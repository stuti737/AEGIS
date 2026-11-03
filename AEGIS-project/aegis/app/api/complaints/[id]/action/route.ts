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
      // Body may be empty
    }

    const action = (body.action as string) || 'warning';
    const tier = Number(body.tier ?? body.warningTier ?? 1);
    const note = (body.note as string) || (body.sanctionNote as string) || `Action executed: ${action}`;
    const days = Number(body.days ?? 30);

    return NextResponse.json({
      success: true,
      complaintId: id,
      action,
      warningTierIssued: tier,
      status: 'action_taken',
      probationActive: tier >= 2,
      suspensionActive: action === 'suspension' || tier === 3,
      suspensionDays: action === 'suspension' || tier === 3 ? days : 0,
      note,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to process action', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return NextResponse.json({
    success: true,
    complaintId: id,
    availableActions: ['warning', 'suspension', 'probation', 'resolve'],
  });
}
