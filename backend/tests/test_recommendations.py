from datetime import datetime
from types import SimpleNamespace

import pytest
from sklearn.feature_extraction.text import TfidfVectorizer

from app.recommendations.service import RecommendationService


class FakeResult:
    def __init__(self, products):
        self.products = products

    def first(self):
        return len(self.products), datetime(2026, 1, 1)

    def scalars(self):
        return self

    def all(self):
        return self.products


class FakeSession:
    async def execute(self, _statement):
        return FakeResult(
            [
                SimpleNamespace(id=1),
                SimpleNamespace(id=2),
                SimpleNamespace(id=3),
            ]
        )


@pytest.mark.asyncio
async def test_recommendations_rank_similar_product_before_unrelated(monkeypatch):
    service = RecommendationService()
    texts = [
        "wireless bluetooth headphones audio",
        "bluetooth wireless speaker audio",
        "ceramic mug tea cup",
    ]
    service.vectorizer = TfidfVectorizer(stop_words="english")
    service.tfidf_matrix = service.vectorizer.fit_transform(texts)
    service.product_ids = [1, 2, 3]
    service.catalog_signature = (3, datetime(2026, 1, 1))

    async def fetch_by_ids(ids, _session):
        return [SimpleNamespace(id=product_id) for product_id in ids]

    monkeypatch.setattr(service, "_fetch_products_by_ids", fetch_by_ids)
    recommendations = await service.recommend_by_product(
        seed_product_id=1, session=FakeSession(), limit=2
    )

    assert [product.id for product in recommendations] == [2, 3]
