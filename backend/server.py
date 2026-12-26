import json
import mimetypes
import os
import re
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import unquote, urlparse

import mysql.connector

if __package__:
    from .db import execute, get_connection, query
    from .errors import friendly_error, friendly_exception
else:
    from db import execute, get_connection, query
    from errors import friendly_error, friendly_exception


FRONTEND_DIR = os.path.realpath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
PORT = 8000


class InvalidInput(Exception):
    pass


class NotFound(Exception):
    pass


def _optional(value):
    return None if value is None or value == "" else value


def _to_int(value):
    if isinstance(value, bool):
        raise InvalidInput("Invalid number")
    if isinstance(value, str) and not re.fullmatch(r"[+-]?\d+", value.strip()):
        raise InvalidInput("Invalid number")
    if isinstance(value, float) and not value.is_integer():
        raise InvalidInput("Invalid number")
    try:
        return int(value)
    except (TypeError, ValueError, OverflowError) as exc:
        raise InvalidInput("Invalid number") from exc


def _required(body, key):
    value = body.get(key)
    if value is None or value == "":
        raise InvalidInput(f"{key} is required")
    return value


def _expect_object(body):
    if not isinstance(body, dict):
        raise InvalidInput("JSON body must be an object")
    return body


def _dashboard():
    queries = {
        "donors": "SELECT COUNT(*) AS n FROM Donor",
        "medicines": "SELECT COUNT(*) AS n FROM Medicine",
        "batches": "SELECT COUNT(*) AS n FROM Donation_Item",
        "units_available": (
            "SELECT COALESCE(SUM(remaining_qty), 0) AS n FROM Donation_Item "
            "WHERE remaining_qty > 0 AND expiry_date > CURDATE()"
        ),
        "expiring_soon": (
            "SELECT COUNT(*) AS n FROM v_donation_item "
            "WHERE expiry_status = 'Expiring Soon' AND remaining_qty > 0"
        ),
        "expired": (
            "SELECT COUNT(*) AS n FROM v_donation_item "
            "WHERE expiry_status = 'Expired' AND remaining_qty > 0"
        ),
        "low_stock": "SELECT COUNT(*) AS n FROM Donation_Item WHERE stock_status = 'Low Stock'",
        "distributed_units": (
            "SELECT COALESCE(SUM(quantity_distributed), 0) AS n FROM Distribution"
        ),
    }
    result = {}
    for key, statement in queries.items():
        rows = query(statement)
        result[key] = int(rows[0]["n"])
    return result


def _get_api(path):
    if path == "/api/dashboard":
        return _dashboard(), 200
    if path == "/api/donors":
        return query("SELECT * FROM Donor ORDER BY donor_id DESC"), 200
    if path == "/api/medicines":
        return query("SELECT * FROM Medicine ORDER BY medicine_id DESC"), 200
    if path == "/api/recipients":
        return query("SELECT * FROM Recipient ORDER BY recipient_id DESC"), 200
    if path == "/api/donations":
        return query(
            "SELECT d.donation_id, d.donation_date, d.donation_status, "
            "don.donor_name, don.donor_type "
            "FROM Donation d JOIN Donor don ON don.donor_id = d.donor_id "
            "ORDER BY d.donation_id DESC"
        ), 200
    if path == "/api/items":
        return query(
            "SELECT v.item_id, v.batch_no, v.quantity, v.remaining_qty, v.expiry_date, "
            "v.stock_status, v.expiry_status, m.medicine_name, m.category, "
            "m.dosage_form, v.donation_id "
            "FROM v_donation_item v "
            "JOIN Medicine m ON m.medicine_id = v.medicine_id "
            "ORDER BY v.item_id DESC"
        ), 200
    if path == "/api/items/available":
        return query(
            "SELECT v.item_id, v.batch_no, v.remaining_qty, v.expiry_date, "
            "m.medicine_name, m.dosage_form, m.strength "
            "FROM v_donation_item v "
            "JOIN Medicine m ON m.medicine_id = v.medicine_id "
            "WHERE v.remaining_qty > 0 AND v.expiry_status = 'Valid' "
            "ORDER BY v.expiry_date, v.item_id"
        ), 200
    if path == "/api/distributions":
        return query(
            "SELECT d.distribution_id, d.quantity_distributed, d.distribution_date, "
            "r.recipient_name, m.medicine_name, di.batch_no "
            "FROM Distribution d "
            "JOIN Recipient r ON r.recipient_id = d.recipient_id "
            "JOIN Donation_Item di ON di.item_id = d.item_id "
            "JOIN Medicine m ON m.medicine_id = di.medicine_id "
            "ORDER BY d.distribution_id DESC"
        ), 200
    if path == "/api/alerts/expiring":
        return query(
            "SELECT m.medicine_name, v.batch_no, v.quantity, v.remaining_qty, v.expiry_date "
            "FROM v_donation_item v "
            "JOIN Medicine m ON m.medicine_id = v.medicine_id "
            "WHERE v.expiry_status = 'Expiring Soon' AND v.remaining_qty > 0 "
            "ORDER BY v.expiry_date"
        ), 200
    if path == "/api/logs":
        return query("SELECT * FROM Inventory_Log ORDER BY log_id DESC LIMIT 200"), 200
    raise NotFound("Not found")


def _post_donor(body):
    body = _expect_object(body)
    donor_id = execute(
        "INSERT INTO Donor (donor_name, donor_type, contact_no, email, address, city) "
        "VALUES (%s, %s, %s, %s, %s, %s)",
        (
            _required(body, "donor_name"),
            _required(body, "donor_type"),
            _required(body, "contact_no"),
            _optional(body.get("email")),
            _optional(body.get("address")),
            _optional(body.get("city")),
        ),
    )
    return {"donor_id": donor_id}, 201


def _post_medicine(body):
    body = _expect_object(body)
    medicine_id = execute(
        "INSERT INTO Medicine (medicine_name, category, manufacturer, dosage_form, strength, unit) "
        "VALUES (%s, %s, %s, %s, %s, %s)",
        (
            _required(body, "medicine_name"),
            _required(body, "category"),
            _optional(body.get("manufacturer")),
            _required(body, "dosage_form"),
            _optional(body.get("strength")),
            _optional(body.get("unit")) or "Strip",
        ),
    )
    return {"medicine_id": medicine_id}, 201


def _post_recipient(body):
    body = _expect_object(body)
    recipient_id = execute(
        "INSERT INTO Recipient (recipient_name, recipient_type, contact_no, address) "
        "VALUES (%s, %s, %s, %s)",
        (
            _required(body, "recipient_name"),
            _required(body, "recipient_type"),
            _required(body, "contact_no"),
            _optional(body.get("address")),
        ),
    )
    return {"recipient_id": recipient_id}, 201


def _post_donation(body):
    body = _expect_object(body)
    items = body.get("items")
    if not isinstance(items, list) or not items:
        raise InvalidInput("At least one item is required")

    donor_id = _to_int(_required(body, "donor_id"))
    donation_date = _required(body, "donation_date")
    received_by = _optional(body.get("received_by"))
    notes = _optional(body.get("notes"))
    prepared_items = []
    for item in items:
        if not isinstance(item, dict):
            raise InvalidInput("Invalid item")
        prepared_items.append((
            _to_int(_required(item, "medicine_id")),
            _required(item, "batch_no"),
            _to_int(_required(item, "quantity")),
            _optional(item.get("manufacture_date")),
            _required(item, "expiry_date"),
        ))

    conn = get_connection()
    cur = None
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO Donation (donor_id, donation_date, received_by, notes) "
            "VALUES (%s, %s, %s, %s)",
            (donor_id, donation_date, received_by, notes),
        )
        donation_id = cur.lastrowid
        for medicine_id, batch_no, quantity, manufacture_date, expiry_date in prepared_items:
            cur.execute(
                "INSERT INTO Donation_Item "
                "(donation_id, medicine_id, batch_no, quantity, manufacture_date, expiry_date) "
                "VALUES (%s, %s, %s, %s, %s, %s)",
                (
                    donation_id,
                    medicine_id,
                    batch_no,
                    quantity,
                    manufacture_date,
                    expiry_date,
                ),
            )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        try:
            if cur is not None:
                cur.close()
        finally:
            conn.close()

    return {"donation_id": donation_id, "items_inserted": len(prepared_items)}, 201


def _insert_distribution(body):
    return execute(
        "INSERT INTO Distribution "
        "(recipient_id, item_id, quantity_distributed, distributed_by, remarks) "
        "VALUES (%s, %s, %s, %s, %s)",
        (
            _to_int(_required(body, "recipient_id")),
            _to_int(_required(body, "item_id")),
            _to_int(_required(body, "quantity_distributed")),
            _optional(body.get("distributed_by")),
            _optional(body.get("remarks")),
        ),
    )


def _post_distribution(body):
    body = _expect_object(body)
    try:
        distribution_id = _insert_distribution(body)
    except mysql.connector.Error as err:
        if err.errno != 1213:
            raise
        distribution_id = _insert_distribution(body)
    return {"distribution_id": distribution_id}, 201


def _put_master(
    path,
    body,
    resource,
    table,
    id_column,
    fields,
    required_fields,
    defaults=None,
):
    match = re.fullmatch(rf"/api/{resource}/([^/]+)", path)
    if not match:
        return None
    try:
        record_id = int(match.group(1))
    except ValueError as exc:
        raise InvalidInput("Invalid id") from exc
    body = _expect_object(body)
    defaults = defaults or {}
    values = []
    for field in fields:
        value = _required(body, field) if field in required_fields else _optional(body.get(field))
        if value is None:
            value = defaults.get(field)
        values.append(value)
    assignments = ", ".join(f"{field} = %s" for field in fields)
    execute(
        f"UPDATE {table} SET {assignments} WHERE {id_column} = %s",
        (*values, record_id),
    )
    return {"updated": record_id}, 200


def _put_api(path, body):
    definitions = (
        (
            "donors",
            "Donor",
            "donor_id",
            ("donor_name", "donor_type", "contact_no", "email", "address", "city"),
            {"donor_name", "donor_type", "contact_no"},
            {},
        ),
        (
            "medicines",
            "Medicine",
            "medicine_id",
            ("medicine_name", "category", "manufacturer", "dosage_form", "strength", "unit"),
            {"medicine_name", "category", "dosage_form"},
            {"unit": "Strip"},
        ),
        (
            "recipients",
            "Recipient",
            "recipient_id",
            ("recipient_name", "recipient_type", "contact_no", "address"),
            {"recipient_name", "recipient_type", "contact_no"},
            {},
        ),
    )
    for resource, table, id_column, fields, required_fields, defaults in definitions:
        result = _put_master(
            path,
            body,
            resource,
            table,
            id_column,
            fields,
            required_fields,
            defaults,
        )
        if result is not None:
            return result
    raise NotFound("Not found")


def _delete_api(path):
    definitions = {
        "donors": ("Donor", "donor_id"),
        "medicines": ("Medicine", "medicine_id"),
        "recipients": ("Recipient", "recipient_id"),
        "donations": ("Donation", "donation_id"),
    }
    match = re.fullmatch(r"/api/([^/]+)/([^/]+)", path)
    if not match or match.group(1) not in definitions:
        raise NotFound("Not found")

    resource, raw_id = match.groups()
    try:
        record_id = int(raw_id)
    except ValueError as exc:
        raise InvalidInput("Invalid id") from exc
    table, id_column = definitions[resource]
    execute(f"DELETE FROM {table} WHERE {id_column} = %s", (record_id,))
    return {"deleted": record_id}, 200


class Handler(BaseHTTPRequestHandler):
    def _json(self, data, status=200):
        payload = json.dumps(data, default=str).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise InvalidInput("Invalid Content-Length") from exc
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise InvalidInput("Invalid JSON") from exc

    def _serve_static(self, path):
        decoded_path = unquote(urlparse(path).path)
        if "\x00" in decoded_path:
            self._json({"error": "Not found"}, 404)
            return 404
        if decoded_path == "/":
            decoded_path = "/index.html"

        target = os.path.realpath(os.path.join(FRONTEND_DIR, decoded_path.lstrip("/\\")))
        try:
            if os.path.commonpath((FRONTEND_DIR, target)) != FRONTEND_DIR:
                self._json({"error": "Not found"}, 404)
                return 404
        except ValueError:
            self._json({"error": "Not found"}, 404)
            return 404

        if not os.path.isfile(target):
            self._json({"error": "Not found"}, 404)
            return 404

        content_type, _ = mimetypes.guess_type(target)
        content_type = content_type or "application/octet-stream"
        with open(target, "rb") as file:
            payload = file.read()
        self.send_response(200)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8" if content_type.startswith("text/") or content_type in ("application/javascript", "application/json") else content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
        return 200

    def _log(self, method, path, status):
        print(f"[API] {method} {path} -> {status}", flush=True)

    def _handle_api(self, method, path, body=None):
        try:
            if method == "GET":
                data, status = _get_api(path)
            elif method == "POST":
                body = _expect_object(body)
                routes = {
                    "/api/donors": _post_donor,
                    "/api/medicines": _post_medicine,
                    "/api/recipients": _post_recipient,
                    "/api/donations": _post_donation,
                    "/api/distributions": _post_distribution,
                }
                if path not in routes:
                    raise NotFound("Not found")
                data, status = routes[path](body)
            elif method == "PUT":
                data, status = _put_api(path, body)
            else:
                data, status = _delete_api(path)
        except NotFound as err:
            data, status = {"error": str(err)}, 404
        except InvalidInput as err:
            data, status = {"error": str(err)}, 400
        except mysql.connector.Error as err:
            data, status = friendly_error(err), 400
        except Exception as err:
            data, status = friendly_exception(err), 500

        self._json(data, status)
        self._log(method, path, status)

    def do_GET(self):
        path = urlparse(self.path).path
        if not path.startswith("/api/"):
            try:
                status = self._serve_static(self.path)
            except Exception as err:
                data = friendly_exception(err)
                status = 500
                self._json(data, status)
            self._log("GET", path, status)
            return
        self._handle_api("GET", path)

    def _handle_write(self, method):
        path = urlparse(self.path).path
        try:
            body = self._read_json()
            self._handle_api(method, path, body)
        except InvalidInput as err:
            status = 400
            self._json({"error": str(err)}, status)
            self._log(method, path, status)
        except mysql.connector.Error as err:
            status = 400
            self._json(friendly_error(err), status)
            self._log(method, path, status)
        except Exception as err:
            status = 500
            self._json(friendly_exception(err), status)
            self._log(method, path, status)

    def do_POST(self):
        self._handle_write("POST")

    def do_PUT(self):
        self._handle_write("PUT")

    def do_DELETE(self):
        self._handle_write("DELETE")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", PORT))
    print(f"MediCycle backend running at http://localhost:{port}")
    print(f"Try: http://localhost:{port}/api/dashboard")
    HTTPServer(("0.0.0.0", port), Handler).serve_forever()
