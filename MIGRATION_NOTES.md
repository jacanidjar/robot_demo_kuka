# Migração ABB → KUKA - Resumo das Alterações

## 📋 Visão Geral
Este documento descreve todas as alterações feitas para migrar o projeto de demonstração de robô ABB para KUKA.

---

## 🔄 Principais Mudanças

### 1. **Linguagem de Programação**
- **Antes**: RAPID (ABB Robotics)
- **Depois**: KRL - KUKA Robot Language

### 2. **Sintaxe de Código**

#### ABB RAPID (Antigo):
```rapid
MODULE MainModule
  CONST robtarget pHome := [[0,0,0],[1,0,0,0],[0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
  CONST robtarget pPick := [[200,500,300],[0,0,1,0],[0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
  
  PROC main()
    MoveJ pHome, v1000, z50, tool0;
    MoveJ pPick, v500, fine, tool0;
    SetDO gripper, 1;
  ENDPROC
ENDMODULE
```

#### KUKA KRL (Novo):
```krl
DEF MainProgram()
  ; Declarações de posição
  DECL E6POS xHome = {X 0, Y 0, Z 0, A 0, B 0, C 0}
  DECL E6POS xPick = {X 200, Y 500, Z 300, A 0, B 0, C 0}
  
  ; Programa principal
  PTP xHome
  PTP xPick
  SET_DO gripper, TRUE
END
```

---

## 📝 Diferenças Principais entre RAPID e KRL

| Aspecto | ABB RAPID | KUKA KRL |
|---------|-----------|----------|
| **Declaração de Módulo** | `MODULE ... ENDMODULE` | `DEF ... END` |
| **Declaração de Procedimento** | `PROC ... ENDPROC` | `DEF ... END` |
| **Constantes** | `CONST robtarget pName := [...]` | `DECL E6POS xName = {...}` |
| **Formato de Posição** | `[[x,y,z],[q1,q2,q3,q4],...]` | `{X x, Y y, Z z, A a, B b, C c}` |
| **Movimento Ponto-a-Ponto** | `MoveJ target, speed, zone, tool` | `PTP target` |
| **Movimento Linear** | `MoveL target, speed, zone, tool` | `LIN target` |
| **Saída Digital** | `SetDO signal, value;` | `SET_DO signal, value` |
| **Comentários** | `! comentário` | `; comentário` |
| **Nomenclatura de Eixos** | J1, J2, J3, J4, J5, J6 | A1, A2, A3, A4, A5, A6 |
| **Nomenclatura de Posições** | pHome, pPick (prefixo 'p') | xHome, xPick (prefixo 'x') |

---

## 📁 Arquivos Modificados

### 1. **README.md**
- ✅ Atualizado para mencionar KUKA ao invés de ABB
- ✅ Referências a RAPID substituídas por KRL
- ✅ Descrições bilíngues (EN/PT) mantidas

### 2. **package.json**
- ✅ Nome do pacote alterado: `robot-demo` → `robot-demo-kuka`

### 3. **src/logic/rapidInterpreter.ts → src/logic/krlInterpreter.ts**
- ✅ Arquivo renomeado
- ✅ Parser adaptado para sintaxe KRL:
  - `DECL E6POS` ao invés de `CONST robtarget`
  - Formato `{X y, Y y, Z z, A a, B b, C c}` ao invés de `[[x,y,z],...]`
  - Comandos `PTP`/`LIN` ao invés de `MoveJ`/`MoveL`
  - `SET_DO` com TRUE/FALSE ao invés de 1/0
- ✅ Comentários atualizados (A1-A6 ao invés de J1-J6)

### 4. **src/App.tsx**
- ✅ Import atualizado: `krlInterpreter` ao invés de `rapidInterpreter`
- ✅ Código de exemplo convertido para KRL
- ✅ Nome do arquivo exibido: `MainProgram.src` ao invés de `MainModule.mod`
- ✅ Label de linguagem: `KRL` ao invés de `RAPID`
- ✅ Status do robô: "Axis" ao invés de "Joint"

### 5. **src/components/RobotArm.tsx**
- ✅ Comentários atualizados: A1-A6 ao invés de J1-J6

### 6. **src/components/RobotScene.tsx**
- ℹ️ Nenhuma alteração necessária (código genérico)

---

## 🎯 Características do KRL Implementadas

### ✅ Declarações de Posição
```krl
DECL E6POS xHome = {X 0, Y 0, Z 0, A 0, B 0, C 0}
```
- **E6POS**: Tipo de dado para posições cartesianas com 6 valores
- **X, Y, Z**: Coordenadas cartesianas em mm
- **A, B, C**: Ângulos de orientação em graus

### ✅ Movimentos
```krl
PTP xHome    ; Point-to-Point (movimento rápido)
LIN xTarget  ; Linear (movimento linear)
```

### ✅ Controle de I/O
```krl
SET_DO gripper, TRUE   ; Ativa saída digital
SET_DO gripper, FALSE  ; Desativa saída digital
```

### ✅ Comentários
```krl
; Este é um comentário em KRL
```

---

## 🚀 Como Usar

### Executar o Projeto:
```bash
npm install
npm run dev
```

### Enviar para GitHub:
Execute o script `setup_kuka_repo.bat` ou manualmente:
```bash
git remote set-url origin https://github.com/jacanidjar/robot_demo_kuka.git
git add .
git commit -m "Migrated from ABB/RAPID to KUKA/KRL"
git push -u origin main
```

---

## 📚 Recursos Adicionais

### Documentação KUKA KRL:
- [KUKA System Software (KSS)](https://www.kuka.com)
- Tipos de dados: E6POS, E6AXIS, FRAME
- Comandos de movimento: PTP, LIN, CIRC
- Programação estruturada: DEF, END, IF, FOR, WHILE

### Diferenças Conceituais:
1. **KUKA usa coordenadas cartesianas (X,Y,Z,A,B,C)** mais frequentemente
2. **ABB usa robtarget com quaternions** para orientação
3. **KUKA tem sintaxe mais próxima de Pascal/BASIC**
4. **ABB tem sintaxe mais próxima de C/Java**

---

## ✨ Próximos Passos Sugeridos

1. **Adicionar mais comandos KRL**:
   - `CIRC` (movimento circular)
   - `WAIT SEC` (espera em segundos)
   - `IF...THEN...ENDIF` (condicionais)
   - `FOR...ENDFOR` (loops)

2. **Melhorar o modelo 3D**:
   - Usar cores laranja características da KUKA
   - Adicionar modelo mais realista (ex: KR 6 R900, KR AGILUS)

3. **Adicionar mais funcionalidades**:
   - Editor de código interativo
   - Validação de sintaxe KRL
   - Simulação de velocidade variável
   - Visualização de trajetória

4. **Documentação**:
   - Tutorial de KRL básico
   - Exemplos de programas comuns
   - Comparação detalhada RAPID vs KRL

---

## 📞 Suporte

Para dúvidas sobre KRL ou este projeto, consulte:
- Documentação oficial KUKA
- Manuais de programação KRL
- Comunidade de robótica industrial

---

**Data da Migração**: 2026-01-13  
**Versão**: 1.0.0  
**Status**: ✅ Completo
