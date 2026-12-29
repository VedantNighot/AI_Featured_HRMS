from django.conf import settings
from cryptography.fernet import Fernet

def get_cipher():
    return Fernet(settings.BANK_ACCOUNT_ENCRYPTION_KEY)


def encrypt_account_number(account_number):
    return get_cipher().encrypt(
        account_number.encode("utf-8")
    ).decode("utf-8")


def decrypt_account_number(encrypted_account_number):
    return get_cipher().decrypt(
        encrypted_account_number.encode("utf-8")
    ).decode("utf-8")