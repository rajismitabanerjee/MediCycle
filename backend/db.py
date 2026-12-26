import os

import mysql.connector


DB_CONFIG = {
    "host": "localhost",
    "user": "rakesh",
    "password": "12345",
    "database": "medicycle_db",
    "autocommit": False,
}


def get_connection():
    return mysql.connector.connect(**DB_CONFIG)


def query(sql, params=()):
    conn = get_connection()
    cur = None
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute(sql, params)
        return cur.fetchall()
    finally:
        try:
            if cur is not None:
                cur.close()
        finally:
            conn.close()


def execute(sql, params=()):
    conn = get_connection()
    cur = None
    try:
        cur = conn.cursor()
        cur.execute(sql, params)
        lastrowid = cur.lastrowid
        conn.commit()
        return lastrowid
    except Exception:
        conn.rollback()
        raise
    finally:
        try:
            if cur is not None:
                cur.close()
        finally:
            conn.close()


def execute_transaction(statements):
    conn = get_connection()
    cur = None
    try:
        cur = conn.cursor()
        lastrowids = []
        for sql, params in statements:
            cur.execute(sql, params)
            lastrowids.append(cur.lastrowid)
        conn.commit()
        return lastrowids
    except Exception:
        conn.rollback()
        raise
    finally:
        try:
            if cur is not None:
                cur.close()
        finally:
            conn.close()
