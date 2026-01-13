export type RobotState = {
    joints: [number, number, number, number, number, number]; // [EN] A1-A6 angles in radians / [PT] Ângulos A1-A6 em radianos
    gripperOpen: boolean;
};

export type CodeLine = {
    id: number;
    text: string;
    command?: string;
    args?: string[];
};

export type ParseResult = {
    lines: CodeLine[];
    targets: Record<string, number[]>;
};

// [EN] Simplified KRL parser / [PT] Analisador KRL simplificado
export function parseCode(code: string): ParseResult {
    const lines: CodeLine[] = [];
    const targets: Record<string, number[]> = {
        // [EN] Default targets if needed / [PT] Alvos padrão se necessário
    };

    code.split('\n').forEach((line, index) => {
        const trimmed = line.trim();

        // 1. [EN] Parse DECL declarations / [PT] Analisar declarações DECL
        // Format: DECL E6POS xHome = {X 0, Y 0, Z 0, A 0, B 0, C 0}
        if (trimmed.startsWith('DECL') && trimmed.includes('E6POS')) {
            // [EN] Simple parsing assuming standard formatting / [PT] Análise simples assumindo formatação padrão
            const assignmentParts = trimmed.split('=');
            if (assignmentParts.length === 2) {
                const namePart = assignmentParts[0].trim();
                const parts = namePart.split(/\s+/);
                const name = parts[parts.length - 1]; // "xHome"

                const valuePart = assignmentParts[1];

                // [EN] Extract position {X x, Y y, Z z, A a, B b, C c} / [PT] Extrair posição {X x, Y y, Z z, A a, B b, C c}
                const xMatch = valuePart.match(/X\s+(-?\d+(\.\d+)?)/);
                const yMatch = valuePart.match(/Y\s+(-?\d+(\.\d+)?)/);
                const zMatch = valuePart.match(/Z\s+(-?\d+(\.\d+)?)/);
                const aMatch = valuePart.match(/A\s+(-?\d+(\.\d+)?)/);
                const bMatch = valuePart.match(/B\s+(-?\d+(\.\d+)?)/);
                const cMatch = valuePart.match(/C\s+(-?\d+(\.\d+)?)/);

                if (xMatch && yMatch && zMatch) {
                    const x = parseFloat(xMatch[1]);
                    const y = parseFloat(yMatch[1]);
                    const z = parseFloat(zMatch[1]);
                    const a = aMatch ? parseFloat(aMatch[1]) : 0;
                    const b = bMatch ? parseFloat(bMatch[1]) : 0;
                    const c = cMatch ? parseFloat(cMatch[1]) : 0;

                    // [EN] MOCK INVERSE KINEMATICS / [PT] CINEMÁTICA INVERSA SIMULADA
                    // [EN] We map x,y,z to joints loosely to demonstrate "movement" based on values.
                    // [PT] Mapeamos x,y,z para juntas livremente para demonstrar "movimento" baseado em valores.
                    // [EN] Real IK would be better but this is a visual demo. / [PT] IK real seria melhor, mas isso é uma demo visual.
                    // [EN] Scaling: 500u ~ 1 radian for visual effect / [PT] Escala: 500u ~ 1 radiano para efeito visual
                    targets[name] = [
                        x / 500,
                        y / 500,
                        z / 500,
                        a * (Math.PI / 180), // Convert degrees to radians
                        b * (Math.PI / 180) + 1.57, // A5 90 deg down
                        c * (Math.PI / 180)
                    ];
                }
            }
        }

        // 2. [EN] Identify executable lines vs comments/declarations / [PT] Identificar linhas executáveis vs comentários/declarações
        if (!trimmed || trimmed.startsWith(';') || trimmed.startsWith('DEF') || trimmed.startsWith('END') || trimmed.startsWith('DECL')) {
            lines.push({ id: index + 1, text: line });
        } else {
            // [EN] Parses "PTP xHome" or "WAIT SEC 1" / [PT] Analisa "PTP xHome" ou "WAIT SEC 1"
            const parts = trimmed.split(/\s+/);
            const command = parts[0];
            const args = parts.slice(1);

            lines.push({ id: index + 1, text: line, command, args });
        }
    });

    return { lines, targets };
}

// [EN] Execute a single step of automation / [PT] Executa um único passo da automação
export function executeStep(line: CodeLine, currentState: RobotState, targets: Record<string, number[]>): RobotState {
    if (!line.command) return currentState;

    const newState = { ...currentState };

    if (line.command === 'PTP' || line.command === 'LIN') {
        // PTP (Point-to-Point) or LIN (Linear) movement
        const targetName = line.args?.[0];
        if (targetName && targets[targetName]) {
            newState.joints = targets[targetName] as [number, number, number, number, number, number];
        }
    } else if (line.command === 'SET_DO') {
        // SET_DO gripper, TRUE
        const signal = line.args?.[0]?.replace(',', '');
        const value = line.args?.[1];
        if (signal === 'gripper') {
            newState.gripperOpen = (value === 'FALSE' || value === 'false');
        }
    } else if (line.command === 'WAIT') {
        // [EN] WAIT is a pause. The execution loop handles the step delay. / [PT] WAIT é uma pausa. O loop de execução lida com o atraso do passo.
        // [EN] We just return the same state. / [PT] Apenas retornamos o mesmo estado.
        return newState;
    }

    return newState;
}
