from scripts.models import LocalizedText
from scripts.parser import (
    disambiguate_slug,
    parse_album_description,
    parse_infos_site,
    parse_photo_caption,
    slugify_album_folder,
)


def test_slugify_strips_numeric_prefix_and_accents():
    slug, title = slugify_album_folder("01_Lumière_Matinale")
    assert slug == "lumiere-matinale"
    assert title == "Lumière Matinale"

    slug2, title2 = slugify_album_folder("01_Statues_and_Trees")
    assert slug2 == "statues-and-trees"
    assert title2 == "Statues and Trees"

    slug3, title3 = slugify_album_folder("03-L'Atelier_d'Été")
    assert slug3 == "l-atelier-d-ete"
    assert title3 == "L'Atelier d'Été"


def test_disambiguate_slug_handles_collisions():
    seen: set[str] = set()
    assert disambiguate_slug("lumiere-matinale", seen) == "lumiere-matinale"
    assert disambiguate_slug("lumiere-matinale", seen) == "lumiere-matinale-2"
    assert disambiguate_slug("lumiere-matinale", seen) == "lumiere-matinale-3"


def test_parse_photo_caption_delimiters_and_fallback():
    assert parse_photo_caption("Matin à Paris | Morning in Paris") == LocalizedText(
        fr="Matin à Paris", en="Morning in Paris"
    )
    assert parse_photo_caption("Lumière // Light") == LocalizedText(
        fr="Lumière", en="Light"
    )
    assert parse_photo_caption("Silence d'hiver") == LocalizedText(
        fr="Silence d'hiver", en="Silence d'hiver"
    )
    assert parse_photo_caption("") == LocalizedText(fr="", en="")
    assert parse_photo_caption(None) == LocalizedText(fr="", en="")


def test_parse_album_description_bilingual_and_mobile_captions():
    raw = """\ufeffTitre: Lumière Matinale\r
\r
Une série photographiée à l'aube dans le 11e arrondissement.\r
\r
[CAPTIONS]\r
IMG_001.jpg: Premiers rayons | First light\r
IMG_002.JPG: Souffle silencieux\r
\r
=== EN ===\r
Title: Morning Light\r
\r
A series photographed at dawn in Paris's 11th arrondissement.\r
"""
    title, desc, captions = parse_album_description(raw, "Fallback Title")
    assert title == LocalizedText(fr="Lumière Matinale", en="Morning Light")
    assert desc.fr == ["Une série photographiée à l'aube dans le 11e arrondissement."]
    assert desc.en == ["A series photographed at dawn in Paris's 11th arrondissement."]
    assert captions["img_001.jpg"] == LocalizedText(
        fr="Premiers rayons", en="First light"
    )
    assert captions["img_002.jpg"] == LocalizedText(
        fr="Souffle silencieux", en="Souffle silencieux"
    )


def test_parse_album_description_falls_back_when_en_missing():
    raw = "Statues & Arbres\n\nPromenade calme entre pierre et feuillage."
    title, desc, captions = parse_album_description(raw, "Default")
    assert title == LocalizedText(fr="Statues & Arbres", en="Statues & Arbres")
    assert desc.fr == ["Promenade calme entre pierre et feuillage."]
    assert desc.en == ["Promenade calme entre pierre et feuillage."]
    assert captions == {}


def test_parse_album_description_numbered_legendes():
    raw = """Statues et arbres

Promenades d'automne à Paris.

[LEGENDES]
1 : La Liberté en automne | Liberty in autumn
3 : Souvenir d'automne | Autumn memory

=== EN ===
Statues and Trees

Autumn walks in Paris.
"""
    title, desc, captions = parse_album_description(raw, "Fallback")
    assert title == LocalizedText(fr="Statues et arbres", en="Statues and Trees")
    assert captions["1"] == LocalizedText(fr="La Liberté en automne", en="Liberty in autumn")
    assert captions["3"] == LocalizedText(fr="Souvenir d'automne", en="Autumn memory")


def test_parse_infos_site_full_bilingual_with_bom_and_crlf():
    raw = """\ufeff[SITE_TITLE]\r
Atelier Souffle & Lumière\r
\r
[TAGLINE]\r
Yoga et photographie à Paris\r
\r
[BIO]\r
Je pratique et j'enseigne le yoga à Paris depuis huit ans.\r
\r
La photographie argentique et numérique accompagne mon regard au quotidien.\r
\r
[COURS_STUDIOS]\r
# Comment line ignored\r
Lundi | 19h00 - 20h15 | Studio Marais | Paris 3e, 12 rue des Archives | https://example.com/marais\r
Jeudi | 08h30 - 09h30 | Maison Souffle | Paris 11e\r
\r
[COURS_ZOOM]\r
Cours en direct le dimanche matin à 10h.\r
Écrivez-moi pour recevoir le lien Zoom.\r
\r
[COURS_PRIVES]\r
Séances individuelles ou en petit groupe à domicile dans Paris.\r
\r
[CONTACT]\r
Email: bonjour@atelier-paris.fr\r
Instagram: @atelier.paris\r
WhatsApp: +33 6 12 34 56 78\r
Phone: +33 6 12 34 56 78\r
Location: Paris, France\r
\r
[MENTIONS_LEGALES]\r
Éditeur : Atelier Souffle & Lumière, Paris.\r
\r
=== EN ===\r
[SITE_TITLE]\r
Breath & Light Studio\r
\r
[TAGLINE]\r
Yoga and photography in Paris\r
\r
[BIO]\r
I have been practicing and teaching yoga in Paris for eight years.\r
\r
[STUDIO_CLASSES]\r
Monday | 7:00 PM - 8:15 PM | Studio Marais | Paris 3rd, 12 rue des Archives | https://example.com/marais\r
\r
[ZOOM_CLASSES]\r
Live Sunday morning class at 10 AM CET.\r
\r
[PRIVATE_CLASSES]\r
One-on-one and small group sessions in Paris.\r
\r
[LEGAL]\r
Publisher: Breath & Light Studio, Paris.\r
"""
    parsed = parse_infos_site(raw)
    assert parsed["site_title"] == LocalizedText(
        fr="Atelier Souffle & Lumière", en="Breath & Light Studio"
    )
    assert parsed["tagline"] == LocalizedText(
        fr="Yoga et photographie à Paris", en="Yoga and photography in Paris"
    )
    assert len(parsed["bio"].fr) == 2
    assert parsed["bio"].en == [
        "I have been practicing and teaching yoga in Paris for eight years."
    ]
    assert len(parsed["studios_fr"]) == 2
    assert parsed["studios_fr"][0].day == "Lundi"
    assert parsed["studios_fr"][0].url == "https://example.com/marais"
    assert parsed["studios_fr"][1].url == ""
    assert len(parsed["studios_en"]) == 1
    assert parsed["studios_en"][0].day == "Monday"
    assert parsed["zoom"].en == ["Live Sunday morning class at 10 AM CET."]
    assert parsed["private"].en == ["One-on-one and small group sessions in Paris."]
    assert parsed["contact"].email == "bonjour@atelier-paris.fr"
    assert parsed["contact"].instagram_handle == "@atelier.paris"
    assert parsed["contact"].instagram_url == "https://instagram.com/atelier.paris"
    assert parsed["contact"].whatsapp_url == "https://wa.me/33612345678"
    assert parsed["contact"].phone_href == "tel:+33612345678"
    assert parsed["legal"].fr == ["Éditeur : Atelier Souffle & Lumière, Paris."]
    assert parsed["legal"].en == ["Publisher: Breath & Light Studio, Paris."]


def test_parse_infos_site_partial_en_falls_back_to_fr():
    raw = """[BIO]
Texte français.

[COURS_STUDIOS]
Mardi | 18h30 | Studio Canal | Paris 10e

[COURS_ZOOM]
Dimanche matin sur Zoom.

=== EN ===
[BIO]
English bio only.
"""
    parsed = parse_infos_site(raw)
    assert parsed["bio"].fr == ["Texte français."]
    assert parsed["bio"].en == ["English bio only."]
    assert len(parsed["studios_en"]) == 1
    assert parsed["studios_en"][0].studio == "Studio Canal"
    assert parsed["zoom"].en == ["Dimanche matin sur Zoom."]


def test_parse_infos_site_malformed_studio_line_does_not_crash():
    raw = """[COURS_STUDIOS]
Lundi | 19h00 | Studio Marais
Horaire spécial sur demande cet été
"""
    parsed = parse_infos_site(raw)
    assert len(parsed["studios_fr"]) == 2
    assert parsed["studios_fr"][0].studio == "Studio Marais"
    assert parsed["studios_fr"][1].studio == "Horaire spécial sur demande cet été"


def test_parse_infos_site_empty_returns_empty_dict():
    assert parse_infos_site("\ufeff\r\n   \n") == {}


def test_parse_infos_site_preserves_google_docs_single_newline_paragraphs_and_bullets():
    raw = """[COURS_ZOOM]
- Dimanche 10h00 (heure de Paris)
- Mercredi 19h00 (pratique douce)
Écrivez-moi pour recevoir le lien.
"""
    parsed = parse_infos_site(raw)
    assert parsed["zoom"].fr == [
        "- Dimanche 10h00 (heure de Paris)",
        "- Mercredi 19h00 (pratique douce)",
        "Écrivez-moi pour recevoir le lien.",
    ]


def test_parse_infos_site_normalizes_studio_urls_and_mobile_instagram_links():
    raw = """[COURS_STUDIOS]
Lundi | 19h00 | Studio Bare | Paris 11e | www.studio-marais.fr
Mardi | 18h00 | Studio Unsafe | Paris 3e | javascript:alert(1)
Jeudi | 08h30 | Studio Secure | Paris 10e | https://studio-ok.fr/planning

[CONTACT]
Instagram: https://www.instagram.com/yoga.paris/?igsh=abc123&utm_source=ig
"""
    parsed = parse_infos_site(raw)
    assert parsed["studios_fr"][0].url == "https://www.studio-marais.fr"
    assert parsed["studios_fr"][1].url == ""
    assert parsed["studios_fr"][2].url == "https://studio-ok.fr/planning"
    assert parsed["contact"].instagram_handle == "@yoga.paris"
    assert parsed["contact"].instagram_url == "https://instagram.com/yoga.paris"

    raw_schemeless = "[CONTACT]\nInstagram: instagram.com/paris.flow/\n"
    parsed2 = parse_infos_site(raw_schemeless)
    assert parsed2["contact"].instagram_handle == "@paris.flow"
    assert parsed2["contact"].instagram_url == "https://instagram.com/paris.flow"


def test_parse_infos_site_optional_iyengar_section_and_alias():
    raw = """[YOGA_IYENGAR]
Le Yoga Iyengar met l'accent sur la précision de l'alignement.
L'utilisation de supports rend la pratique accessible à tous.

=== EN ===
[IYENGAR_YOGA]
Iyengar Yoga emphasizes precision and alignment.
"""
    parsed = parse_infos_site(raw)
    assert parsed["iyengar"].fr == [
        "Le Yoga Iyengar met l'accent sur la précision de l'alignement.",
        "L'utilisation de supports rend la pratique accessible à tous.",
    ]
    assert parsed["iyengar"].en == ["Iyengar Yoga emphasizes precision and alignment."]

    raw_fr_only = "[IYENGAR]\nPratique progressive et précise.\n"
    parsed_fr_only = parse_infos_site(raw_fr_only)
    assert parsed_fr_only["iyengar"].fr == ["Pratique progressive et précise."]
    assert parsed_fr_only["iyengar"].en == ["Pratique progressive et précise."]


def test_parse_infos_site_concise_studio_link_formats():
    raw = """[COURS_STUDIOS]
Centre de Yoga Iyengar de Paris | 35 avenue Victor Hugo, 75116 Paris | https://centreiyengar-paris.fr/cours-de-yoga/
BeYoga | https://www.beyoga.fr/fr/cours-de-yoga-paris-14-5-6-nouveaux-yogis
Lundi | 19h00 | Studio Marais
"""
    parsed = parse_infos_site(raw)
    studios = parsed["studios_fr"]
    assert len(studios) == 3

    assert studios[0].day == ""
    assert studios[0].time == ""
    assert studios[0].studio == "Centre de Yoga Iyengar de Paris"
    assert studios[0].address == "35 avenue Victor Hugo, 75116 Paris"
    assert studios[0].url == "https://centreiyengar-paris.fr/cours-de-yoga/"

    assert studios[1].day == ""
    assert studios[1].time == ""
    assert studios[1].studio == "BeYoga"
    assert studios[1].address == ""
    assert studios[1].url == "https://www.beyoga.fr/fr/cours-de-yoga-paris-14-5-6-nouveaux-yogis"

    assert studios[2].day == "Lundi"
    assert studios[2].time == "19h00"
    assert studios[2].studio == "Studio Marais"
    assert studios[2].url == ""



