"""Typed data models for the site-content.json manifest shared with Astro."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class LocalizedText:
    fr: str
    en: str

    def to_dict(self) -> dict[str, str]:
        return {"fr": self.fr, "en": self.en}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> LocalizedText:
        fr = str(data.get("fr", ""))
        en = str(data.get("en", fr))
        return cls(fr=fr, en=en)


@dataclass(frozen=True)
class LocalizedList:
    fr: list[str]
    en: list[str]

    def to_dict(self) -> dict[str, list[str]]:
        return {"fr": list(self.fr), "en": list(self.en)}

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> LocalizedList:
        fr = [str(x) for x in data.get("fr", [])]
        en_raw = data.get("en")
        en = [str(x) for x in en_raw] if en_raw is not None else list(fr)
        return cls(fr=fr, en=en)


@dataclass(frozen=True)
class ImageVariant:
    width: int
    height: int
    path: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "width": self.width,
            "height": self.height,
            "path": self.path,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ImageVariant:
        return cls(
            width=int(data["width"]),
            height=int(data["height"]),
            path=str(data["path"]),
        )


@dataclass(frozen=True)
class ProcessedImage:
    id: str
    filename: str
    caption: LocalizedText
    width: int
    height: int
    aspect_ratio: float
    variants: list[ImageVariant] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "filename": self.filename,
            "caption": self.caption.to_dict(),
            "width": self.width,
            "height": self.height,
            "aspectRatio": self.aspect_ratio,
            "variants": [v.to_dict() for v in self.variants],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ProcessedImage:
        return cls(
            id=str(data["id"]),
            filename=str(data["filename"]),
            caption=LocalizedText.from_dict(data.get("caption", {})),
            width=int(data["width"]),
            height=int(data["height"]),
            aspect_ratio=float(data["aspectRatio"]),
            variants=[ImageVariant.from_dict(v) for v in data.get("variants", [])],
        )


@dataclass(frozen=True)
class StudioClass:
    day: str
    time: str
    studio: str
    address: str = ""
    url: str = ""

    def to_dict(self) -> dict[str, str]:
        return {
            "day": self.day,
            "time": self.time,
            "studio": self.studio,
            "address": self.address,
            "url": self.url,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> StudioClass:
        return cls(
            day=str(data.get("day", "")),
            time=str(data.get("time", "")),
            studio=str(data.get("studio", "")),
            address=str(data.get("address", "")),
            url=str(data.get("url", "")),
        )


@dataclass(frozen=True)
class ClassesSection:
    studios_fr: list[StudioClass]
    studios_en: list[StudioClass]
    zoom: LocalizedList
    private: LocalizedList

    def to_dict(self) -> dict[str, Any]:
        return {
            "studios": {
                "fr": [s.to_dict() for s in self.studios_fr],
                "en": [s.to_dict() for s in self.studios_en],
            },
            "zoom": self.zoom.to_dict(),
            "private": self.private.to_dict(),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ClassesSection:
        studios = data.get("studios", {})
        studios_fr = [StudioClass.from_dict(s) for s in studios.get("fr", [])]
        studios_en_raw = studios.get("en")
        studios_en = (
            [StudioClass.from_dict(s) for s in studios_en_raw]
            if studios_en_raw is not None
            else list(studios_fr)
        )
        return cls(
            studios_fr=studios_fr,
            studios_en=studios_en,
            zoom=LocalizedList.from_dict(data.get("zoom", {})),
            private=LocalizedList.from_dict(data.get("private", {})),
        )


@dataclass(frozen=True)
class ContactInfo:
    email: str = ""
    instagram_handle: str = ""
    instagram_url: str = ""
    whatsapp_display: str = ""
    whatsapp_url: str = ""
    phone_display: str = ""
    phone_href: str = ""
    location: LocalizedText = field(
        default_factory=lambda: LocalizedText(fr="Paris, France", en="Paris, France")
    )
    note: LocalizedList = field(default_factory=lambda: LocalizedList(fr=[], en=[]))

    def to_dict(self) -> dict[str, Any]:
        return {
            "email": self.email,
            "instagramHandle": self.instagram_handle,
            "instagramUrl": self.instagram_url,
            "whatsappDisplay": self.whatsapp_display,
            "whatsappUrl": self.whatsapp_url,
            "phoneDisplay": self.phone_display,
            "phoneHref": self.phone_href,
            "location": self.location.to_dict(),
            "note": self.note.to_dict(),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ContactInfo:
        return cls(
            email=str(data.get("email", "")),
            instagram_handle=str(data.get("instagramHandle", "")),
            instagram_url=str(data.get("instagramUrl", "")),
            whatsapp_display=str(data.get("whatsappDisplay", "")),
            whatsapp_url=str(data.get("whatsappUrl", "")),
            phone_display=str(data.get("phoneDisplay", "")),
            phone_href=str(data.get("phoneHref", "")),
            location=LocalizedText.from_dict(
                data.get("location", {"fr": "Paris, France", "en": "Paris, France"})
            ),
            note=LocalizedList.from_dict(data.get("note", {})),
        )


@dataclass(frozen=True)
class Album:
    id: str
    folder_name: str
    slug: str
    title: LocalizedText
    description: LocalizedList
    cover_photo_id: str | None
    photos: list[ProcessedImage] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "folderName": self.folder_name,
            "slug": self.slug,
            "title": self.title.to_dict(),
            "description": self.description.to_dict(),
            "coverPhotoId": self.cover_photo_id,
            "photos": [p.to_dict() for p in self.photos],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Album:
        return cls(
            id=str(data["id"]),
            folder_name=str(data["folderName"]),
            slug=str(data["slug"]),
            title=LocalizedText.from_dict(data.get("title", {})),
            description=LocalizedList.from_dict(data.get("description", {})),
            cover_photo_id=data.get("coverPhotoId"),
            photos=[ProcessedImage.from_dict(p) for p in data.get("photos", [])],
        )


@dataclass(frozen=True)
class SiteMeta:
    title: LocalizedText
    tagline: LocalizedText
    hero_image: ProcessedImage | None = None
    portrait_image: ProcessedImage | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title.to_dict(),
            "tagline": self.tagline.to_dict(),
            "heroImage": self.hero_image.to_dict() if self.hero_image else None,
            "portraitImage": (
                self.portrait_image.to_dict() if self.portrait_image else None
            ),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> SiteMeta:
        hero = data.get("heroImage")
        portrait = data.get("portraitImage")
        return cls(
            title=LocalizedText.from_dict(data.get("title", {})),
            tagline=LocalizedText.from_dict(data.get("tagline", {})),
            hero_image=ProcessedImage.from_dict(hero) if hero else None,
            portrait_image=ProcessedImage.from_dict(portrait) if portrait else None,
        )


@dataclass(frozen=True)
class SiteContent:
    generated_at: str
    source: str
    site: SiteMeta
    bio: LocalizedList
    classes: ClassesSection
    contact: ContactInfo
    legal: LocalizedList
    albums: list[Album] = field(default_factory=list)
    iyengar: LocalizedList = field(default_factory=lambda: LocalizedList(fr=[], en=[]))

    def to_dict(self) -> dict[str, Any]:
        return {
            "generatedAt": self.generated_at,
            "source": self.source,
            "site": self.site.to_dict(),
            "bio": self.bio.to_dict(),
            "iyengar": self.iyengar.to_dict(),
            "classes": self.classes.to_dict(),
            "contact": self.contact.to_dict(),
            "legal": self.legal.to_dict(),
            "albums": [a.to_dict() for a in self.albums],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> SiteContent:
        return cls(
            generated_at=str(data.get("generatedAt", "")),
            source=str(data.get("source", "sample")),
            site=SiteMeta.from_dict(data.get("site", {})),
            bio=LocalizedList.from_dict(data.get("bio", {})),
            iyengar=LocalizedList.from_dict(data.get("iyengar", {})),
            classes=ClassesSection.from_dict(data.get("classes", {})),
            contact=ContactInfo.from_dict(data.get("contact", {})),
            legal=LocalizedList.from_dict(data.get("legal", {})),
            albums=[Album.from_dict(a) for a in data.get("albums", [])],
        )
