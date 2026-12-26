import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const enc = new TextEncoder();

async function sha256Hex(teks: string) {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(teks));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSign(payload: string, secret: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function buatToken(id: string, secret: string) {
  const exp = Date.now() + 12 * 60 * 60 * 1000; // berlaku 12 jam
  const body = btoa(JSON.stringify({ id, exp }))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sig = await hmacSign(body, secret);
  return `${body}.${sig}`;
}

async function cekToken(token: string, id: string, secret: string) {
  if (!token || !token.includes('.')) return false;
  const [body, sig] = token.split('.');
  const expected = await hmacSign(body, secret);
  if (sig !== expected) return false;
  try {
    const json = JSON.parse(atob(body.replace(/-/g, '+').replace(/_/g, '/')));
    return json.id === id && Number(json.exp) > Date.now();
  } catch {
    return false;
  }
}

function jsonRes(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return jsonRes({ ok: false, error: 'Method tidak didukung' }, 405);

  try {
    const { action, id = 'rt-03-rw-02', pin, pinLama, pinBaru, token, data } = await req.json();
    const url = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const tokenSecret = Deno.env.get('RT_TOKEN_SECRET') || 'ganti-secret-ini-di-dashboard';

    const sb = createClient(url, serviceKey);

    if (action === 'login') {
      const { data: row, error } = await sb
        .from('rt_rahasia')
        .select('data, pin_salt, pin_hash')
        .eq('id', id)
        .single();

      if (error || !row) return jsonRes({ ok: false, error: 'Data RT belum diinisialisasi di server.' }, 404);
      const hash = await sha256Hex(`${row.pin_salt}:${String(pin || '')}`);
      if (hash !== row.pin_hash) return jsonRes({ ok: false, error: 'PIN salah' }, 401);

      const newToken = await buatToken(id, tokenSecret);
      return jsonRes({ ok: true, token: newToken, data: row.data });
    }

    if (action === 'save') {
      if (!(await cekToken(token, id, tokenSecret))) {
        return jsonRes({ ok: false, error: 'Sesi habis, silakan masuk PIN lagi.' }, 401);
      }
      if (!data || typeof data !== 'object') {
        return jsonRes({ ok: false, error: 'Data tidak valid' }, 400);
      }

      const kk = Array.isArray(data.kk) ? data.kk : [];
      const totalKk = kk.length;
      const totalJiwa = kk.reduce((s: number, k: any) => s + (Array.isArray(k.anggota) ? k.anggota.length : 0), 0);

      const { error: err1 } = await sb
        .from('rt_rahasia')
        .update({ data, diperbarui_pada: new Date().toISOString() })
        .eq('id', id);
      if (err1) return jsonRes({ ok: false, error: err1.message }, 500);

      const { error: err2 } = await sb
        .from('rt_publik')
        .upsert({
          id,
          pengaturan: data.pengaturan || {},
          pengurus: data.pengurus || [],
          info: data.info || [],
          total_kk: totalKk,
          total_jiwa: totalJiwa,
          diperbarui_pada: new Date().toISOString(),
        });
      if (err2) return jsonRes({ ok: false, error: err2.message }, 500);

      return jsonRes({ ok: true, total_kk: totalKk, total_jiwa: totalJiwa });
    }

    if (action === 'change_pin') {
      if (!(await cekToken(token, id, tokenSecret))) {
        return jsonRes({ ok: false, error: 'Sesi habis' }, 401);
      }
      if (!/^\d{4,6}$/.test(String(pinBaru || ''))) {
        return jsonRes({ ok: false, error: 'PIN baru harus 4–6 angka' }, 400);
      }
      const { data: row } = await sb
        .from('rt_rahasia')
        .select('pin_salt, pin_hash')
        .eq('id', id)
        .single();
      if (!row) return jsonRes({ ok: false, error: 'Data tidak ditemukan' }, 404);
      const oldHash = await sha256Hex(`${row.pin_salt}:${String(pinLama || '')}`);
      if (oldHash !== row.pin_hash) return jsonRes({ ok: false, error: 'PIN lama salah' }, 401);

      const newSalt = crypto.randomUUID().slice(0, 12);
      const newHash = await sha256Hex(`${newSalt}:${String(pinBaru)}`);
      await sb.from('rt_rahasia').update({ pin_salt: newSalt, pin_hash: newHash }).eq('id', id);
      return jsonRes({ ok: true });
    }

    return jsonRes({ ok: false, error: 'Action tidak dikenal' }, 400);
  } catch (e) {
    return jsonRes({ ok: false, error: String(e) }, 500);
  }
});
