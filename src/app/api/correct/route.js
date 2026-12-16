import { NextResponse } from 'next/server';
import { getClient } from '@/lib/db';

export async function POST(request) {
  let client;
  let transactionStarted = false;

  try {
    const { originalText, originalProductId, correctedProductId } = await request.json();
    
    if (!originalText || !correctedProductId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const normalizedText = originalText
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ');
    if (!normalizedText) {
      return NextResponse.json({ error: 'Original item text is required' }, { status: 400 });
    }

    client = await getClient();
    await client.query('BEGIN');
    transactionStarted = true;

    await client.query(
      `INSERT INTO corrections (scan_id, user_id, original_text, original_product_id, corrected_product_id)
       VALUES (NULL, $1, $2, $3, $4)`,
      ['demo_user', originalText, originalProductId || null, correctedProductId],
    );

    await client.query(
      `INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
       VALUES ($1, $2, 'en', 'user_correction', 1)
       ON CONFLICT (alias_text, language)
       DO UPDATE SET
         product_id = EXCLUDED.product_id,
         source = 'user_correction',
         usage_count = product_aliases.usage_count + 1`,
      [correctedProductId, normalizedText],
    );

    await client.query('COMMIT');
    transactionStarted = false;

    return NextResponse.json({ success: true, message: 'Learned from correction' });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Correction rollback failed:', rollbackError);
      }
    }
    console.error('Correction API Error:', error);
    return NextResponse.json({ error: 'Failed to save correction' }, { status: 500 });
  } finally {
    client?.release();
  }
}