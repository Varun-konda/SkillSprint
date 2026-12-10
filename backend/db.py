
import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    certificate_path = os.getenv(
        "DB_SSL_CA",
        os.path.join(os.path.dirname(__file__), "ca.pem")
    )

    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "4000")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        ssl_ca=certificate_path,
        ssl_verify_cert=True
    )
