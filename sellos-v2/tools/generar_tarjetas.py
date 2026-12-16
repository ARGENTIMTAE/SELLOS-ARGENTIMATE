"""Genera public/img/tarjeta-0..5.png (imagen de la tarjeta para Google Wallet y los mails)."""
import math
import sys
import cairocffi as cairo

W, H = 1032, 336
N = 5
PREMIOS = {4: "10% OFF", 5: "20% OFF"}
NAVY = (11 / 255, 26 / 255, 51 / 255)
NAVY2 = (19 / 255, 40 / 255, 77 / 255)
SILVER = (201 / 255, 206 / 255, 214 / 255)
WHITE = (1, 1, 1)
FONT = "Montserrat"


def texto(ctx, s, x, y, size, color, weight=cairo.FONT_WEIGHT_NORMAL, align="center", spacing=0):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, weight)
    ctx.set_font_size(size)
    ancho = sum(ctx.text_extents(ch)[4] for ch in s) + spacing * (len(s) - 1)
    cx = x - ancho / 2 if align == "center" else x
    ctx.set_source_rgb(*color)
    for ch in s:
        ctx.move_to(cx, y)
        ctx.show_text(ch)
        cx += ctx.text_extents(ch)[4] + spacing


def check(ctx, cx, cy, r, color):
    ctx.set_source_rgb(*color)
    ctx.set_line_width(r * 0.16)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(cx - r * 0.38, cy + r * 0.02)
    ctx.line_to(cx - r * 0.1, cy + r * 0.3)
    ctx.line_to(cx + r * 0.42, cy - r * 0.28)
    ctx.stroke()


def dibujar(llenos, salida):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(s)
    g = cairo.LinearGradient(0, 0, W, H)
    g.add_color_stop_rgb(0, *NAVY2)
    g.add_color_stop_rgb(1, *NAVY)
    ctx.set_source(g)
    ctx.paint()

    # línea plateada fina arriba
    ctx.set_source_rgba(*SILVER, 0.35)
    ctx.set_line_width(1.5)
    ctx.move_to(56, 74)
    ctx.line_to(W - 56, 74)
    ctx.stroke()
    texto(ctx, "TARJETA DE SELLOS", 56, 56, 22, SILVER, cairo.FONT_WEIGHT_BOLD, "left", 4)
    estado = "¡TARJETA COMPLETA!" if llenos == N else f"{llenos} DE {N}"
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(22)
    ancho = sum(ctx.text_extents(ch)[4] for ch in estado) + 3 * (len(estado) - 1)
    texto(ctx, estado, W - 56 - ancho, 56, 22, WHITE, cairo.FONT_WEIGHT_BOLD, "left", 3)

    r = 58
    paso = (W - 112) / N
    cy = 178
    for i in range(1, N + 1):
        cx = 56 + paso * (i - 0.5)
        lleno = i <= llenos
        premio = i in PREMIOS
        ctx.new_path()
        if lleno:
            ctx.arc(cx, cy, r, 0, 2 * math.pi)
            rg = cairo.RadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r)
            rg.add_color_stop_rgb(0, 1, 1, 1)
            rg.add_color_stop_rgb(1, *SILVER)
            ctx.set_source(rg)
            ctx.fill()
            check(ctx, cx, cy, r, NAVY)
        else:
            ctx.arc(cx, cy, r, 0, 2 * math.pi)
            ctx.set_source_rgba(1, 1, 1, 0.05)
            ctx.fill_preserve()
            ctx.set_source_rgba(*SILVER, 0.9 if premio else 0.55)
            ctx.set_line_width(3 if premio else 2)
            if not premio:
                ctx.set_dash([6, 7])
            ctx.stroke()
            ctx.set_dash([])
            texto(ctx, str(i), cx, cy + 14, 40, SILVER if premio else (0.55, 0.6, 0.68), cairo.FONT_WEIGHT_BOLD)
        if premio:
            texto(ctx, PREMIOS[i], cx, cy + r + 40, 22, WHITE, cairo.FONT_WEIGHT_BOLD, spacing=1)
    s.write_to_png(salida)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "public/img"
    for k in range(N + 1):
        dibujar(k, f"{out}/tarjeta-{k}.png")
    print("ok")
