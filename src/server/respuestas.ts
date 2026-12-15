export const fallo = (status: number, error: string) => Response.json({ error }, { status });

/** La app sigue funcionando en el navegador mientras la base no esté lista. */
export const sinBase = () => Response.json({ local: true }, { status: 503 });
