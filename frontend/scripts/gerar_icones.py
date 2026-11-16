"""Gera os ícones PNG do PWA (sem bibliotecas). Uso: python frontend/scripts/gerar_icones.py  — troque FUNDO para mudar a cor."""
import os, struct, sys, zlib

destino = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
FUNDO = (13, 118, 128)
LETRA = (255, 255, 255)
AMOSTRAS = 4  # supersampling por eixo (antisserrilhado)

# "F" em coordenadas 0..1 do ícone
RETANGULOS = [(0.33, 0.24, 0.45, 0.76), (0.33, 0.24, 0.70, 0.355), (0.33, 0.455, 0.63, 0.555)]


def dentro_arredondado(x, y, r):
    cx = min(max(x, r), 1 - r)
    cy = min(max(y, r), 1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def na_letra(x, y, escala):
    x = 0.5 + (x - 0.5) / escala
    y = 0.5 + (y - 0.5) / escala
    return any(a <= x <= c and b <= y <= d for a, b, c, d in RETANGULOS)


def gerar(tamanho, raio, escala_letra, arquivo):
    linhas = []
    passo = 1 / (tamanho * AMOSTRAS)
    for py in range(tamanho):
        linha = bytearray([0])
        for px in range(tamanho):
            soma = [0, 0, 0, 0]
            for sy in range(AMOSTRAS):
                for sx in range(AMOSTRAS):
                    x = (px * AMOSTRAS + sx + 0.5) * passo
                    y = (py * AMOSTRAS + sy + 0.5) * passo
                    if raio and not dentro_arredondado(x, y, raio):
                        continue
                    cor = LETRA if na_letra(x, y, escala_letra) else FUNDO
                    soma[0] += cor[0]; soma[1] += cor[1]; soma[2] += cor[2]; soma[3] += 255
            n = AMOSTRAS * AMOSTRAS
            alfa = soma[3] / n
            if alfa:
                linha += bytes([round(soma[0] / (soma[3] / 255)), round(soma[1] / (soma[3] / 255)), round(soma[2] / (soma[3] / 255)), round(alfa)])
            else:
                linha += bytes([0, 0, 0, 0])
        linhas.append(bytes(linha))

    def bloco(tipo, dados):
        return struct.pack('>I', len(dados)) + tipo + dados + struct.pack('>I', zlib.crc32(tipo + dados) & 0xFFFFFFFF)

    png = b'\x89PNG\r\n\x1a\n'
    png += bloco(b'IHDR', struct.pack('>IIBBBBB', tamanho, tamanho, 8, 6, 0, 0, 0))
    png += bloco(b'IDAT', zlib.compress(b''.join(linhas), 9))
    png += bloco(b'IEND', b'')
    with open(os.path.join(destino, arquivo), 'wb') as f:
        f.write(png)
    print(arquivo, len(png), 'bytes')


os.makedirs(destino, exist_ok=True)
gerar(192, 0.22, 1.0, 'icone-192.png')
gerar(512, 0.22, 1.0, 'icone-512.png')
gerar(512, 0, 0.78, 'icone-maskable-512.png')   # sem cantos, letra na zona segura (Android recorta)
gerar(180, 0, 0.9, 'apple-touch-icon.png')       # iOS arredonda sozinho
