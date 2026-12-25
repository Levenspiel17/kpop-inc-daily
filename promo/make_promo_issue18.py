#!/usr/bin/env python3
"""Build Issue #18 SNS promo cards (1080x1350, 4:5) for K-POP INC. DAILY.

Reuses the Issue #08 card toolkit (fonts, background, masthead, footer).
Outputs:
  issue-18-cover-card.png    (cover story card — no QR per feedback rule)
  issue-18-book-cta-card.png (book CTA card — regular $4.99)
"""
import importlib.util
import os

from PIL import Image, ImageDraw

BASE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('mp', os.path.join(BASE, 'make_promo.py'))
mp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mp)

F, tw, draw_tracked, draw_runs, wrap_lines = mp.F, mp.tw, mp.draw_tracked, mp.draw_runs, mp.wrap_lines
W, H, S = mp.W, mp.H, mp.S
ACCENT, WHITE, MUTED, FAINT, RULE, GOLD = mp.ACCENT, mp.WHITE, mp.MUTED, mp.FAINT, mp.RULE, mp.GOLD


def footer18(d, tagline):
    d.line([64 * S, 1212 * S, 1016 * S, 1212 * S], fill=RULE, width=int(1.5 * S))
    draw_tracked(d, 64, 1236, "kpop-inc-daily.vercel.app", F("sans600", 21), WHITE)
    draw_tracked(d, 1016, 1237, "@KpopIncDaily", F("sans500", 20), MUTED, anchor="r")
    draw_tracked(d, 64, 1276, tagline, F("label", 15), FAINT, tracking=1.6)
    d.rectangle([1008 * S, 1277 * S, 1016 * S, 1285 * S], fill=ACCENT)


def card_cover():
    img = mp.make_bg(glow=(0.88, 0.10), strength=(60, 18, 74), seed=45)
    d = ImageDraw.Draw(img, "RGBA")

    mp.ring_art(d, 902, 236)
    mp.masthead(d, "VOL. 01 · ISSUE #18 · DEC 26, 2026")

    draw_tracked(d, 64, 140, "COVER STORY · THE TWO-WAY STAGE", F("label700", 21), ACCENT, tracking=2.2)

    head = [
        [("The Encore", "serif", WHITE)],
        [("Is the Product.", "serif_i", ACCENT)],
    ]
    size = 120
    while size > 50:
        ok = True
        for run_line in head:
            w = sum(tw(d, t, F(k, size)) for (t, k, _) in run_line)
            if w > 690 * S:
                ok = False
                break
        if ok:
            break
        size -= 1
    y = 184
    lh = size * 1.11
    for run_line in head:
        draw_runs(d, 64, y, [(t, F(k, size), c, 0) for (t, k, c) in run_line])
        y += lh
    y -= lh
    last_bbox = d.textbbox((64 * S, y * S), "Is the Product.", font=F("serif", size))
    head_bottom = last_bbox[3] / S

    y_dek = head_bottom + 30
    fdek = F("sans", 24.5)
    dek = ("K-pop took 11.9% of the world's top-100 touring grosses in 2026, up from 2.8% in 2024. "
           "As the rooms got bigger, the acts started handing the show back: TWICE's fan-voted encore, "
           "SEVENTEEN's never-ending \"VERY NICE,\" LE SSERAFIM's \"Find Saki.\"")
    dlines = wrap_lines(d, dek, fdek, 848)
    for ln in dlines:
        d.text((64 * S, y_dek * S), ln, font=fdek, fill=(206, 200, 190))
        y_dek += 37
    y_dek -= 37
    dek_bbox = d.textbbox((64 * S, y_dek * S), dlines[-1], font=fdek)
    dek_bottom = dek_bbox[3] / S

    y_in = dek_bottom + 34
    d.line([64 * S, y_in * S, 1016 * S, y_in * S], fill=(38, 38, 47), width=int(1.2 * S))
    y_in += 15
    draw_tracked(d, 64, y_in,
                 "INSIDE  ·  BILLBOARD 11.9%  ·  TWICE  ·  SEVENTEEN  ·  LE SSERAFIM  ·  SBS GAYO AT 30  ·  CRAVITY",
                 
                 F("label", 17.5), (150, 145, 136), tracking=1.4)

    rows = [
        ("01", "K-pop takes 11.9% of top-100 tour grosses \u2014 2.8% in 2024, 7.7% in 2025"),
        ("02", "Fan-voted encores, endless \u201cVERY NICE\u201d and \u201cFind Saki\u201d \u2014 the crowd gets a role"),
        ("03", "SBS Gayo Daejeon at 30 closes with SHINee; CRAVITY renew all nine"),
    ]
    ry = 702
    draw_tracked(d, 64, ry, "IN THIS ISSUE", F("label700", 16), MUTED, tracking=1.9)
    d.line([64 * S, (ry + 30) * S, 1016 * S, (ry + 30) * S], fill=(38, 38, 47), width=int(1.1 * S))
    ry += 44
    for num, text in rows:
        d.text((64 * S, ry * S), num, font=F("label700", 22), fill=ACCENT)
        d.text((112 * S, (ry + 1) * S), text, font=F("sans500", 23), fill=(214, 208, 198))
        ry += 58
        d.line([64 * S, (ry - 16) * S, 1016 * S, (ry - 16) * S], fill=(30, 30, 38), width=int(1.0 * S))

    mp.metrics_strip(img, d, 952, [
        ("11.9%", "", "SHARE OF TOP-100 TOUR GROSSES · 2026"),
        ("1.2M", "", "TWICE \u201cTHIS IS FOR\u201d TICKETS · 66 SHOWS"),
        ("2016", "", "YEAR \u201cVERY NICE\u201d CAME OUT"),
    ])

    # no QR (feedback rule) — text call only
    mp.draw_tracked(d, 1016, 1122, "FULL ISSUE · SOURCES", F("label", 14), FAINT, tracking=1.4, anchor="r")
    mp.draw_runs(d, 1016, 1146, [("OPEN THE MAGAZINE  ", F("label700", 15.5), ACCENT, 1.6),
                                 ("↗", F("sans700", 15), ACCENT, 0)], anchor="r")
    d = ImageDraw.Draw(img, "RGBA")

    footer18(d, "SOFT POWER, FANDOM ECONOMICS & GLOBAL CULTURE — A NEW ISSUE EVERY DAY, 8:30 AM KST")

    out = img.convert("RGB").resize((W, H), Image.LANCZOS)
    path = os.path.join(BASE, "issue-18-cover-card.png")
    out.save(path, "PNG", optimize=True)
    print("saved", path, out.size)


def card_cta():
    img = mp.make_bg(glow=(0.90, 0.88), strength=(64, 14, 70), seed=49)
    d = ImageDraw.Draw(img, "RGBA")

    mp.ring_art(d, 960, 120)
    mp.masthead(d, "FEATURED BOOK · AMAZON KINDLE · 107 PAGES")

    draw_tracked(d, 64, 140, "THE BOOK BEHIND ISSUE #18", F("label700", 21), ACCENT, tracking=2.2)

    lines = ["Participation", "Is the Product."]
    size = 84
    while size > 50:
        fh = F("serif", size)
        if max(tw(d, ln, fh) for ln in lines) <= 952 * S:
            break
        size -= 1
    fh = F("serif", size)
    y = 184
    lh = size * 1.12
    for ln in lines:
        d.text((64 * S, y * S), ln, font=fh, fill=WHITE)
        y += lh
    y_last = y - lh
    last_bb = d.textbbox((64 * S, y_last * S), lines[-1], font=fh)
    sub_y = last_bb[3] / S + 24
    sub_lines = wrap_lines(d,
                           "From fan chants to encore votes — the fandom economy is a two-way contract, and the fan is its second performer.",
                           F("sans500", 23), 952)
    for ln in sub_lines:
        d.text((64 * S, sub_y * S), ln, font=F("sans500", 23), fill=(206, 200, 190))
        sub_y += 33
    sub_y -= 33
    sub_bb = d.textbbox((64 * S, sub_y * S), sub_lines[-1], font=F("sans500", 23))
    sub_bottom = sub_bb[3] / S

    # Book block
    book_y = sub_bottom + 34
    bx, bw, bh = 64, 437, 350
    src = Image.open(mp.BOOK_IMG).convert("RGB")
    d.rounded_rectangle([(bx - 6) * S, (book_y - 6) * S, (bx + bw + 6) * S, (book_y + bh + 6) * S],
                        radius=int(18 * S), outline=(255, 59, 127, 120), width=int(1.6 * S))
    mp.paste_rounded(img, src, bx, book_y, bw, bh, 12)
    d = ImageDraw.Draw(img, "RGBA")

    tx = 580
    fbadge_l = F("label700", 16.5)
    fbadge_star = F("sans700", 14)
    r1 = ("FEATURED BOOK  ·  ", fbadge_l, GOLD, 1.5)
    r2 = ("★", fbadge_star, GOLD, 0)
    r3 = (" 5.0", fbadge_l, GOLD, 1.5)
    bwidth = (tw(d, r1[0], r1[1], r1[3]) + tw(d, r2[0], r2[1]) + tw(d, r3[0], r3[1], r3[3])) / S
    pill = Image.new("RGBA", img.size, (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill)
    pd.rounded_rectangle([tx * S, (book_y + 2) * S, (tx + bwidth + 34) * S, (book_y + 38) * S],
                         radius=int(18 * S), fill=(224, 179, 84, 28), outline=(224, 179, 84, 130), width=int(1.3 * S))
    img.paste(pill, (0, 0), pill)
    d = ImageDraw.Draw(img, "RGBA")
    draw_runs(d, tx + 17, book_y + 10, [r1, r2, r3])

    ty = book_y + 54
    ft = F("serif", 42)
    for ln in ["Soft Power", "Case Study :", "K-POP INC."]:
        d.text((tx * S, ty * S), ln, font=ft, fill=WHITE)
        ty += 45
    draw_tracked(d, tx, ty + 6, "LEVENSPIEL ESP  ·  107 PAGES", F("label", 16.5), ACCENT, tracking=1.8)
    ty += 40
    fdesc = F("sans", 19)
    desc = ("From BoA's 2001 Oricon debut to the 2026 stadium economy — the playbook of soft power, "
            "fandom economics and the machine behind the stars.")
    for ln in wrap_lines(d, desc, fdesc, 436):
        d.text((tx * S, ty * S), ln, font=fdesc, fill=(188, 183, 173))
        ty += 29

    # Price pill under description
    fpromo = F("label700", 16)
    promo_txt = "$4.99 · KINDLE EDITION · 107 PAGES"
    pw = tw(d, promo_txt, fpromo, 1.4) / S
    pill2 = Image.new("RGBA", img.size, (0, 0, 0, 0))
    p2 = ImageDraw.Draw(pill2)
    p2.rounded_rectangle([tx * S, (ty + 10) * S, (tx + pw + 30) * S, (ty + 44) * S],
                         radius=int(17 * S), fill=(224, 179, 84, 28), outline=(224, 179, 84, 140), width=int(1.3 * S))
    img.paste(pill2, (0, 0), pill2)
    d = ImageDraw.Draw(img, "RGBA")
    draw_tracked(d, tx + 15, ty + 18, promo_txt, fpromo, GOLD, tracking=1.4)

    # Pull quote block
    qy = book_y + bh + 40
    d.rectangle([64 * S, qy * S, 69 * S, (qy + 96) * S], fill=ACCENT)
    draw_tracked(d, 92, qy - 4, "“The fan is no longer the audience of the", F("serif_i", 30), WHITE)
    draw_tracked(d, 92, qy + 42, "experience economy; the fan is the second performer.”", F("serif_i", 30), WHITE)
    draw_tracked(d, 92, qy + 92, "— INSIDE THE BOOK · DAILY EXCERPT #18", F("label", 16), MUTED, tracking=1.7)

    # CTA button
    by = 1038
    btn_r = 952
    d.rounded_rectangle([64 * S, by * S, btn_r * S, (by + 92) * S], radius=int(14 * S), fill=ACCENT)
    fcta = F("label700", 33)
    wlbl = tw(d, "READ ON AMAZON KINDLE", fcta, 2.2)
    farr = F("sans700", 28)
    warr = tw(d, "↗", farr)
    gap = 12 * S
    px = ((64 + btn_r) * S - wlbl - gap - warr) / 2
    cx_ = px
    for ch in "READ ON AMAZON KINDLE":
        d.text((cx_, (by + 27) * S), ch, font=fcta, fill=(255, 255, 255))
        cx_ += d.textlength(ch, font=fcta) + 2.2 * S
    d.text((px + wlbl + gap, (by + 29) * S), "↗", font=farr, fill=(255, 255, 255))

    draw_runs(d, (64 + btn_r) / 2, by + 108, [
        ("ASIN B0FR4BPQ6M  ·  AMAZON KINDLE  ·  ", F("label", 17), MUTED, 1.7),
        ("$4.99 · 107 PAGES · RATED 5.0", F("label700", 17), GOLD, 1.7),
    ], anchor="c")

    # no QR (feedback rule)
    mp.draw_tracked(d, 1016, 1164, "kpop-inc-daily.vercel.app", F("label700", 15), MUTED, tracking=1.4, anchor="r")
    d = ImageDraw.Draw(img, "RGBA")

    footer18(d, "READ THE FREE DAILY DISPATCH — NEW ISSUE EVERY DAY, 8:30 AM KST")

    out = img.convert("RGB").resize((W, H), Image.LANCZOS)
    path = os.path.join(BASE, "issue-18-book-cta-card.png")
    out.save(path, "PNG", optimize=True)
    print("saved", path, out.size)


if __name__ == "__main__":
    card_cover()
    card_cta()
