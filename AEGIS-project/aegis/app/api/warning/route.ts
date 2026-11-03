import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch {
      // Empty
    }

    const complaintId = (body.complaintId as string) || (body.id as string) || 'UNKNOWN';
    const tier = Number(body.tier ?? body.warningTier ?? 1);
    const note =
      (body.note as string) ||
      (body.sanctionNote as string) ||
      `Official Tier ${tier} warning sanction logged.`;

    return NextResponse.json({
      success: true,
      complaintId,
      warningTierIssued: tier,
      status: 'action_taken',
      probationActive: tier >= 2,
      suspensionActive: tier === 3,
      note,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to issue warning', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json({
    status: 'operational',
    service: 'AEGIS Warning Disciplinary Service',
    availableTiers: [1, 2, 3],
  });
}
