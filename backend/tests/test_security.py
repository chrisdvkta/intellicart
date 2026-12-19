import pytest

from app.models.product import ProductCreate
from app.models.category import CategoryCreate
from pydantic import ValidationError


def test_product_create_rejects_negative_stock_and_zero_price():
    with pytest.raises(ValidationError):
        ProductCreate(
            name="Test",
            description="Test product",
            price=0,
            stock_quantity=-1,
            image_url="https://example.com/test.png",
            is_active=True,
        )


def test_category_create_requires_name_and_description():
    with pytest.raises(ValidationError):
        CategoryCreate(name="", description="")
