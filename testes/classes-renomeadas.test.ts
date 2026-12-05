import { BlocoDeclaracao, DeclaracaoVariavel } from "../fontes/declaracoes";
import { AreaTexto } from "../fontes/estruturas/lmht/area-texto";
import { Divisao } from "../fontes/estruturas/lmht/divisao";
import { FolEs } from "../fontes/foles";
import { AvaliadorSintatico } from "../fontes/avaliador-sintatico";
import { Importador } from "../fontes/importador";
import { Lexador } from "../fontes/lexador";
import { SeletorEstrutura } from "../fontes/seletores";
import { Tradutor } from "../fontes/tradutores/tradutor";
import { ValorNumerico, ValorQualitativo, ValorTexto, ValorVirgula } from "../fontes/valores";
import { Hsl } from "../fontes/valores/metodos/foles/hsl";
import { Rgb } from "../fontes/valores/metodos/foles/rgb";
import { ReferenciaVariavel } from "../fontes/valores/referencia-variavel";

/**
 * Empacotadores (esbuild, Terser) podem renomear classes, por exemplo
 * `AreaTexto` para `AreaTexto2`. Estes testes simulam isso e verificam que a
 * tradução não depende de `constructor.name`.
 */
function comClassesRenomeadas<T>(classes: Array<{ name: string }>, funcao: () => T): T {
    const originais = classes.map((classe) => Object.getOwnPropertyDescriptor(classe, "name"));
    classes.forEach((classe) =>
        Object.defineProperty(classe, "name", { value: `${classe.name}2`, configurable: true }),
    );
    try {
        return funcao();
    } finally {
        classes.forEach((classe, indice) => Object.defineProperty(classe, "name", originais[indice]));
    }
}

const classesRenomeadas = [
    AreaTexto,
    Divisao,
    BlocoDeclaracao,
    DeclaracaoVariavel,
    Rgb,
    Hsl,
    ValorNumerico,
    ValorQualitativo,
    ValorTexto,
    ValorVirgula,
    ReferenciaVariavel,
];

describe("Classes renomeadas por empacotadores", () => {
    it("FolEs para CSS", () => {
        const codigo = [
            "$cor-fundo: hsl(120 50% 50%);",
            "area-texto {",
            "    cor: rgb(34, 12, 64);",
            "    cor-fundo: $cor-fundo;",
            "    largura: 10px;",
            "}",
            "divisao {",
            "    cor: hsl(120 50% 50%);",
            "}",
        ].join("\n");

        const esperado = new FolEs(false).converterTextoParaCss(codigo);
        const resultado = comClassesRenomeadas(classesRenomeadas, () =>
            new FolEs(false).converterTextoParaCss(codigo),
        );

        expect(esperado).toContain("textarea {");
        expect(esperado).toContain("rgb(34, 12, 64)");
        expect(resultado).toBe(esperado);
    });

    it("CSS para FolEs", () => {
        const codigo = [
            "textarea {",
            "    color: rgb(34, 12, 64);",
            "    width: 10px;",
            "    margin: 1px, 2px;",
            "}",
        ].join("\n");

        const esperado = new FolEs(false).converterTextoParaFolEs(codigo);
        const resultado = comClassesRenomeadas(classesRenomeadas, () =>
            new FolEs(false).converterTextoParaFolEs(codigo),
        );

        expect(esperado).toContain("area-texto {");
        expect(resultado).toBe(esperado);
    });

    it("Texto de seletor de estrutura", () => {
        const pragmas = { linha: 1, colunaInicial: 1, colunaFinal: 1 };
        const resultado = comClassesRenomeadas(classesRenomeadas, () => [
            new SeletorEstrutura(new AreaTexto(pragmas)).paraTexto(),
            new SeletorEstrutura(new Divisao(pragmas)).paraTexto(),
        ]);

        expect(resultado).toEqual(["area-texto", "divisao"]);
    });

    it("Tradutor traduz estruturas de nome composto", () => {
        const lexador = new Lexador();
        const avaliador = new AvaliadorSintatico(new Importador(lexador));
        const declaracoes = avaliador.analisar(
            lexador.mapear(["area-texto {", "    largura: 10px;", "}"]).simbolos,
        );

        const resultado = comClassesRenomeadas(classesRenomeadas, () =>
            new Tradutor().traduzir(declaracoes),
        );

        const seletor = resultado[0].seletores[0] as SeletorEstrutura;
        expect(seletor.estrutura).toBeInstanceOf(AreaTexto);
        expect(seletor.estrutura.tagHtml).toBe("textarea");
    });
});
