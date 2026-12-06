"""
Gera dados/franca.json a partir do CNEFE (IBGE, Censo 2022) de Franca/SP.

Fonte: https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/
       Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/35_SP/3516200_FRANCA.zip

Uso:   python3 scripts/gerar_base.py caminho/3516200_FRANCA.csv dados/franca.json

Formato de saída (compacto):
  b: [[nome_bairro, lat, lon], ...]                      (posição mediana do bairro)
  r: { "NOME DA RUA": [[idx_bairro, faixa, lat, lon], ...] }
     faixa = número // FAIXA  (posição mediana daquele trecho da rua dentro do bairro)
"""
import csv, json, sys, statistics, unicodedata, collections, re

FAIXA = 200  # tamanho do trecho de numeração, em números


def norm(s):
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", re.sub(r"[^A-Z0-9 ]", " ", s.upper())).strip()


def titulo(s):
    minusculas = {"DA", "DE", "DO", "DAS", "DOS", "E"}
    return " ".join(p.lower() if p in minusculas else p.capitalize() for p in s.split())


def main(entrada, saida):
    bairros = collections.defaultdict(list)
    trechos = collections.defaultdict(list)
    with open(entrada, encoding="latin-1") as f:
        for row in csv.DictReader(f, delimiter=";"):
            if row["NV_GEO_COORD"] not in ("1", "2"):
                continue
            try:
                lat, lon = float(row["LATITUDE"]), float(row["LONGITUDE"])
            except ValueError:
                continue
            bairro = norm(row["DSC_LOCALIDADE"])
            rua = norm(row["NOM_SEGLOGR"])
            if not bairro:
                continue
            bairros[bairro].append((lat, lon))
            if len(rua) >= 3:
                try:
                    num = int(re.sub(r"\D", "", row["NUM_ENDERECO"]) or -1)
                except ValueError:
                    num = -1
                faixa = num // FAIXA if num >= 0 else -1
                trechos[(rua, bairro, faixa)].append((lat, lon))

    nomes = sorted(bairros)
    idx = {n: i for i, n in enumerate(nomes)}
    med = lambda pts, k: round(statistics.median(p[k] for p in pts), 5)
    b = [[titulo(n), med(bairros[n], 0), med(bairros[n], 1)] for n in nomes]

    r = collections.defaultdict(list)
    for (rua, bairro, faixa), pts in sorted(trechos.items()):
        r[rua].append([idx[bairro], faixa, med(pts, 0), med(pts, 1)])

    with open(saida, "w", encoding="utf-8") as f:
        json.dump({"fonte": "IBGE - CNEFE Censo 2022 - Franca/SP (3516200)", "faixa": FAIXA, "b": b, "r": r},
                  f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(b)} bairros, {len(r)} ruas, {sum(len(v) for v in r.values())} trechos")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
