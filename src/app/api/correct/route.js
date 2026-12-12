import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { originalText, originalProductId, correctedProductId } = await request.json();
    
    if (!originalText || !correctedProductId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Hardcoded for this MVP. In production, this comes from your Auth session.
    const userId = 'demo_user'; 
    
    // 1. Log the correction for analytics/history
    await query(
      `INSERT INTO corrections (scan_id, user_id, original_text, original_product_id, corrected_product_id)
       VALUES (NULL, $1, $2, $3, $4)`,
      [userId, originalText, originalProductId || null, correctedProductId]
    );

    // 2. The "Learning" Step: Upsert the new alias into the database
    const normalizedText = originalText.toLowerCase().trim().replace(/[^\w\s]/gi, '');
    
    await query(
      `INSERT INTO product_aliases (product_id, alias_text, language, source, usage_count)
       VALUES ($1, $2, 'en', 'user_correction', 1)
       ON CONFLICT (alias_text, language) 
       DO UPDATE SET usage_count = product_aliases.usage_count + 1`,
      [correctedProductId, normalizedText]
    );

    return NextResponse.json({ success: true, message: 'Learned from correction' });
  } catch (error) {
    console.error('Correction API Error:', error);
    return NextResponse.json({ error: 'Failed to save correction' }, { status: 500 });
  }
}