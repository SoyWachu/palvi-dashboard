# Palvi — Sales Intelligence Dashboard

Reporte ejecutivo diario de métricas B2B SaaS. Diseñado para el Jefe de Ventas que tiene 5 minutos antes de su primera reunión.

## Correr localmente

```bash
npm install
npm run dev
```

Abrir en `http://localhost:5173`. El archivo `metrics.json` ya está en `public/`.

## Decisiones técnicas

**Vite y no Next.js:** Next está pensado para apps con SSR, routing entre páginas y SEO. Este dashboard es una sola página con datos locales — no necesita renderizado en servidor. Vite arranca más rápido, no agrega abstracciones innecesarias y es la herramienta correcta para una SPA simple.

**Recharts y no D3, Chart.js o Tremor:** D3 requiere escribir mucho más código para cosas estándar. Chart.js no tiene integración nativa con React. Tremor es una librería de dashboard completa que me quita control sobre el diseño visual. Recharts es declarativo, se integra naturalmente con React y es suficientemente flexible para customizar colores y tooltips sin pelear contra la librería.

**date-fns y no dayjs o moment:** Moment está deprecado y es pesado. date-fns tiene mejor soporte de TypeScript y es tree-shakeable — solo se importa lo que se usa.

**CSS plano y no Tailwind, styled-components o CSS Modules:** Tailwind requiere configurar el compilador y genera clases largas que hacen el JSX difícil de leer. styled-components agrega runtime overhead. CSS Modules son buenos pero innecesarios para este tamaño. CSS plano con variables globales es predecible y cualquier desarrollador lo entiende sin aprender nada nuevo.

**Separación analytics / UI:** Toda la lógica de negocio vive en `utils/analytics.ts` — cálculo de KPIs, señales, alertas, funnel. Los componentes reciben datos ya procesados y solo renderizan. El beneficio concreto: cambiar un umbral de alerta no toca ningún componente, y la lógica se puede testear de forma aislada.

**Señales semánticas (good/warn/bad/neutral):** En vez de mostrar solo números, cada métrica evalúa si está mejorando o empeorando usando el campo `direction` del JSON — no hay lógica hardcodeada sobre qué métricas son buenas o malas. El color del borde izquierdo de cada KPI card comunica el estado sin tener que leer el número.

**Alertas con dos tipos de umbral:** `generateAlerts()` combina umbrales absolutos (response time >45 min es siempre crítico, independiente de la tendencia) con cambios relativos (creció >15% vs semana anterior). Solo con uno de los dos se pierden casos importantes. Aparecen como "Foco de hoy" — lo primero visible al abrir la app.

**Funnel como estructura principal:** El embudo tráfico→leads→calificados→deals→ganados es el mapa mental del jefe de ventas. Ponerlo primero con números grandes permite identificar el cuello de botella en 2 segundos, antes de entrar al detalle de métricas individuales.

**Manejo de nulls por filtrado:** `avg_response_time_min` viene null los días sin leads. Se filtra del promedio — no se imputa un valor ni se descarta el día entero. Imputar distorsionaría la métrica; descartar el día completo perdería datos válidos de otras métricas.

**Dataset switching sin re-fetch:** El JSON completo se carga una vez en `useMetrics`. Cambiar entre A, B, C y D es un `useState` — instantáneo, sin latencia, sin lógica de caché.

**Una carpeta por componente:** Cada componente tiene su `.tsx`, `.css` e `index.ts` juntos. Barrel exports en `components/index.ts` para que los imports sean limpios. El CSS por componente evita un archivo global que crece sin control y hace difícil saber qué estilos pertenecen a qué.

## Segunda iteración

**Comparación entre datasets lado a lado.** El switch actual cambia el dataset completo. Sería valioso ver A vs B en el mismo gráfico. Requiere refactorizar `MetricChart` para múltiples series.

**Detección de anomalías estadística.** Con 365 días alcanza para usar desviación estándar y marcar outliers reales — más útil que deltas fijos porcentuales.

**Rango de fechas ajustable.** Todo es fijo hoy (últimos 7/30/90 días). El usuario debería seleccionar el período, especialmente para ver tendencias estacionales.
