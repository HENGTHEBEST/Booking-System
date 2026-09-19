Deno.serve(async () => {
  const res = await fetch(`${Deno.env.get("SITE_URL")}/api/cron/reminders`);
  return new Response(await res.text(), { status: res.status });
});
