import { auth } from '@/auth';
import { getEmailDetail } from '@/lib/gmail';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Missing email ID' }, { status: 400 });
  }

  try {
    const email = await getEmailDetail(session.accessToken, id);
    return NextResponse.json({ email });
  } catch (error: any) {
    console.error('Error fetching email details:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
