import json
from pathlib import Path

from scripts.models import SiteContent


def test_sample_content_loads_and_round_trips():
    raw = json.loads(Path("src/data/sample-content.json").read_text(encoding="utf-8"))
    content = SiteContent.from_dict(raw)
    serialized = content.to_dict()

    assert serialized["site"]["title"]["fr"]
    assert serialized["site"]["title"]["en"]
    assert len(serialized["bio"]["fr"]) >= 1
    assert len(serialized["bio"]["en"]) >= 1
    assert len(serialized["classes"]["studios"]["fr"]) >= 1
    assert len(serialized["classes"]["studios"]["en"]) >= 1
    assert serialized["contact"]["email"]
    assert len(serialized["legal"]["fr"]) >= 1
    assert len(serialized["legal"]["en"]) >= 1
    assert serialized == raw
