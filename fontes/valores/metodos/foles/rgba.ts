import { Simbolo } from "../../../lexador";
import { Metodo } from "./metodo";

export class Rgba extends Metodo {
    vermelho: number;
    verde: number;
    azul: number;

    constructor(vermelho: Simbolo, verde: Simbolo, azul: Simbolo) {
        super();
        this.traducao = "rgba";
        this.vermelho = Number(vermelho.lexema);
        this.verde = Number(verde.lexema);
        this.azul = Number(azul.lexema);
    }

    paraTexto() {
        return `rgba(${this.vermelho}, ${this.verde}, ${this.azul})`;
    }
}
