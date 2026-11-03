import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return NextResponse.json({
    success: true,
    complaintId: id,
    status: 'under_review',
    message: `Docket ${id} retrieved`,
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch {
      // Empty
    }

    const tier = body.tier !== undefined ? Number(body.tier) : body.warningTier !== undefined ? Number(body.warningTier) : 1;
    const note = (body.note as string) || (body.sanctionNote as string) || 'Disciplinary record updated';

    return NextResponse.json({
      success: true,
      complaintId: id,
      warningTierIssued: tier,
      status: 'action_taken',
      probationActive: tier >= 2,
      suspensionActive: tier === 3,
      note,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update docket', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(req, context);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(req, context);
}
