export async function codeOf(id: string) {
  const item = (await (await fetch(`/r/${id}.json`)).json()) as { files: { content: string }[] };
  return item.files[0]!.content;
}
