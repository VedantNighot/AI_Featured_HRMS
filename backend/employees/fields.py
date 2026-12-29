from django.db import models

from .encryption import (
    encrypt_account_number,
    decrypt_account_number,
)


class EncryptedAccountNumberField(models.TextField):

    def from_db_value(self, value, expression, connection):
        if value is None:
            return None

        return decrypt_account_number(value)

    def get_prep_value(self, value):
        value = super().get_prep_value(value)

        if value is None:
            return None

        return encrypt_account_number(value)