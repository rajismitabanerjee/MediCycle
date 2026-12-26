def friendly_error(err):
    errno = getattr(err, "errno", None)
    message = getattr(err, "msg", None) or str(err)

    if errno == 1644:
        return {"error": message, "kind": "trigger"}
    if errno == 1062:
        return {"error": "This record already exists (duplicate entry).", "kind": "duplicate"}
    if errno == 1451:
        return {"error": "Cannot delete — this record is referenced by other data.", "kind": "fk"}
    if errno == 1452:
        return {"error": "Selected parent record does not exist.", "kind": "fk"}
    if errno == 3819:
        return {"error": f"A value breaks a database rule: {message}", "kind": "db"}
    if errno == 1045:
        return {"error": "Database login failed. Check credentials.", "kind": "db"}
    if errno in (2003, 2006):
        return {"error": "Cannot reach MySQL server. Is it running?", "kind": "db"}
    if errno == 1213:
        return {"error": "Stock was changed concurrently. Please try again.", "kind": "deadlock"}
    if errno == 1205:
        return {"error": "Another operation is locking this record. Try again.", "kind": "db"}
    if errno == 1406:
        return {"error": "A text value is too long.", "kind": "db"}
    if errno == 1265:
        return {"error": "Invalid value for one or more fields.", "kind": "db"}
    return {"error": f"Database error: {message}", "kind": "db"}


def friendly_exception(exc):
    return {"error": str(exc), "kind": "unknown"}
