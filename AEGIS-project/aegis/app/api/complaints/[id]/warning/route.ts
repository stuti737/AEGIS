import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch {
      // Body might be empty or already parsed
    }

    const tier = Number(body.tier ?? body.warningTier ?? 1);
    const note =
      (body.note as string) ||
      (body.sanctionNote as string) ||
      `Official Tier ${tier} warning sanction issued by institutional authority.`;
    const issuedBy = (body.issuedBy as string) || 'HOD / Disciplinary Board';

    const now = new Date().toISOString();

    return NextResponse.json({
      success: true,
      complaintId: id,
      warningTierIssued: tier,
      status: 'action_taken',
      probationActive: tier >= 2,
      suspensionActive: tier === 3,
      sanctionNote: note,
      issuedBy,
      issuedAt: now,
      timelineEvent: {
        id: `tl_${Date.now()}`,
        stage: `Tier ${tier} Warning Sanction Recorded`,
        timestamp: now.replace('T', ' ').slice(0, 16),
        actor: issuedBy,
        details: note,
        badge: `Tier ${tier} Active`,
      },
      message: `Tier ${tier} Warning recorded for docket ${id}`,
    });
  } catch (error) {
    console.error('Error in warning endpoint:', error);
    return NextResponse.json(
      { error: 'Failed to issue warning', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return POST(req, context);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return NextResponse.json({
    success: true,
    complaintId: id,
    availableTiers: [1, 2, 3],
    status: 'ready',
    timestamp: new Date().toISOString(),
  });
}
