import { NomesEstruturasLmht } from "../estruturas/dicionario-estruturas-lmht";
import { Estrutura } from "../estruturas/estrutura";
import { Pseudoclasse } from "../pseudoclasses/pseudoclasse";
import { Seletor } from "./seletor";

export class SeletorEstrutura extends Seletor {
    estrutura: Estrutura;

    constructor(estrutura: Estrutura, pseudoclasse?: Pseudoclasse) {
        super(pseudoclasse, {
            linha: estrutura.pragmas.linha,
            colunaInicial: estrutura.pragmas.colunaInicial,
            colunaFinal: estrutura.pragmas.colunaFinal,
        });
        this.estrutura = estrutura;
    }

    paraTexto() {
        // Nome FolEs em kebab-case (ex.: `AreaTexto` vira `area-texto`).
        let resultado = NomesEstruturasLmht.get(this.estrutura.constructor);

        if (this.pseudoclasse !== undefined && this.pseudoclasse !== null) {
            resultado += `:${this.pseudoclasse.pseudoclasseCss}`;
        }

        return resultado;
    }
}
