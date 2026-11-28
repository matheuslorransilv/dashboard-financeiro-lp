"""Monta as imagens da LP a partir dos prints reais do app (gerados por design/prints.js).
Uso: python3 design/compor.py <pasta-dos-prints> design/molduras assets/img
As molduras (MacBook, tablet e celular) vêm das imagens originais em design/molduras."""
import sys
from PIL import Image, ImageDraw

R, ORIG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
L = Image.LANCZOS


def mascara(w, h, r, s=4):
    m = Image.new('L', (w * s, h * s), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * s - 1, h * s - 1), r * s, fill=255)
    return m.resize((w, h), L)


def tela(base, nome, x, y, w, h, r, corte=None):
    img = Image.open(f'{R}/{nome}.png').convert('RGBA').resize((w, h), L)
    m = mascara(w, h, r)
    if corte:  # tablet que continua por baixo do celular: corta e só arredonda os cantos da esquerda
        cx = corte - x
        img, m = img.crop((0, 0, cx, h)), m.crop((0, 0, cx, h))
        m.paste(255, (cx // 2, 0, cx, h))
    base.paste(img, (x, y), m)


def janela(nome, saida):
    """Print dentro de uma janela arredondada, no formato 1300x932 dos cards da LP."""
    W, H, X, Y, w, h, r = 1300, 932, 91, 80, 1118, 772, 40
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    img = Image.open(f'{R}/{nome}.png').convert('RGBA').resize((w, h), L)
    c.paste(img, (X, Y), mascara(w, h, r))
    s = 4
    borda = Image.new('RGBA', (w * s, h * s), (0, 0, 0, 0))
    ImageDraw.Draw(borda).rounded_rectangle((0, 0, w * s - 1, h * s - 1), r * s, outline=(232, 236, 242, 255), width=s * 2)
    c.alpha_composite(borda.resize((w, h), L), (X, Y))
    c.save(f'{OUT}/{saida}.webp', quality=92, method=6)


# cards da LP
janela('dash', 'offer-dashboard-azul')
janela('relatorios', 'offer-relatorios-azul')
janela('perfis', 'offer-perfis-azul')
janela('importacao', 'offer-importacao-azul')

# hero: MacBook
h = Image.open(f'{ORIG}/hero.webp').convert('RGBA')
h.paste(Image.open(f'{R}/hero-tela.png').convert('RGBA').resize((1334, 834), L), (233, 120))
h.save(f'{OUT}/hero-azul.webp', quality=92, method=6)

# tablet + celular
b = Image.open(f'{ORIG}/produto.webp').convert('RGBA')
tela(b, 'tablet', 183, 241, 900, 572, 17, corte=970)
sombra = Image.new('RGBA', (26, 572), (0, 0, 0, 0))
for i in range(26):
    ImageDraw.Draw(sombra).line([(i, 0), (i, 571)], fill=(13, 22, 48, int(34 * (i / 25) ** 2)))
b.alpha_composite(sombra, (944, 241))
tela(b, 'celular', 987, 167, 339, 739, 40)
b.save(f'{OUT}/produto-azul.webp', quality=92, method=6)
