# ADR-0001: Registrar las decisiones de arquitectura

- **Estado:** aceptada
- **Fecha:** 2026-12-23

## Contexto

El proyecto se desarrolla durante meses, con decisiones técnicas que condicionan el resto (almacenamiento, vídeo, pagos, autenticación). Con el tiempo, el motivo de una decisión se olvida, y sin él es difícil saber si sigue siendo válida o si se puede cambiar. Además, el proyecto sirve como portfolio: las decisiones razonadas son parte de lo que se quiere mostrar.

## Decisión

Cada decisión de arquitectura importante se registra en un fichero propio dentro de `docs/adr/`, numerado de forma correlativa (`NNNN-titulo-en-minusculas.md`) y escrito con la estructura de [`plantilla.md`](plantilla.md): contexto, decisión, alternativas y consecuencias.

Un ADR aceptado no se edita para cambiar de opinión: se crea otro que lo sustituya y el antiguo pasa a "sustituida por ADR-NNNN". Así queda el historial de lo que se decidió y por qué.

## Alternativas consideradas

- **Dejarlo en el documento de la plataforma:** mezcla el estado actual con el historial de decisiones y se queda desactualizado.
- **Confiar en los mensajes de commit:** no sirven para encontrar una decisión ni explican las alternativas descartadas.
- **No registrar nada:** cero esfuerzo hoy, pero el motivo se pierde.

## Consecuencias

- Cada decisión importante cuesta unos minutos de escritura.
- Quien llegue al proyecto puede leer `docs/adr/` en orden y entender cómo se llegó a la arquitectura actual.
- Hay que decidir qué es "importante": se usa un ADR cuando cambiarlo más adelante saldría caro.
