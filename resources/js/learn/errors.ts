/** The message in a failed JSON response, such as when the shared demo turns a request away. */
export async function errorMessage(response: Response): Promise<string> {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    return body?.message ?? `The server answered ${response.status}.`;
}
