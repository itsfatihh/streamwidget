import Studio from '@/components/widgets/Studio';
import {findStudio} from '@/lib/studio';
import Interactive from '@/components/widgets/Interactive';
import {findInteractive} from '@/lib/interactive';
import LiveWidget from '@/components/widgets/LiveWidget';
import StreamStats from '@/components/widgets/StreamStats';
import {isExtra,isLiveWidget} from '@/lib/extras';
import Extra from '@/components/widgets/Extra';
import { isStats } from '@/lib/streamStats';
import React from 'react';
import { notFound } from 'next/navigation';
import IrlHudWidget from '@/components/widgets/IrlHud';
import MiniMapWidget from '@/components/widgets/MiniMap';
import FollowerGoalWidget from '@/components/widgets/FollowerGoal';
import SubGoalWidget from '@/components/widgets/SubGoal';
import GoalBarWidget from '@/components/widgets/GoalBar';
import PinWidget from '@/components/widgets/PinWidget';
import ChatOverlayWidget from '@/components/widgets/ChatOverlay';
import SubCounterWidget from '@/components/widgets/SubCounter';
import QrTipWidget from '@/components/widgets/QrTip';

export default async function WidgetRenderPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;

  const parsedParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (typeof value === 'string') {
      parsedParams[key] = value;
    } else if (Array.isArray(value) && value.length > 0) {
      parsedParams[key] = value[0];
    }
  }

  if(findStudio(slug))return <div className="obs-overlay h-screen w-full"><Studio id={slug} p={parsedParams}/></div>;
  if(findInteractive(slug))return <div className="obs-overlay h-screen w-full"><Interactive id={slug} p={parsedParams}/></div>;
  if(isLiveWidget(slug)) return <div className="obs-overlay h-screen w-full"><LiveWidget slug={slug} p={parsedParams}/></div>;
  if (isExtra(slug)) return <div className="obs-overlay h-screen w-full"><Extra slug={slug} p={parsedParams}/></div>;
  if (isStats(slug)) return <div className="obs-overlay h-screen w-full"><StreamStats slug={slug} params={parsedParams}/></div>;
  if (slug === 'irl-hud') return <IrlHudWidget searchParams={parsedParams} />;
  if (slug === 'mini-map') return <MiniMapWidget searchParams={parsedParams} />;
  if (slug === 'follower-goal') return <FollowerGoalWidget searchParams={parsedParams} />;
  if (slug === 'sub-goal') return <SubGoalWidget searchParams={parsedParams} />;
  if (slug === 'goal-bar') return <GoalBarWidget searchParams={parsedParams} />;
  if (slug === 'pinned-message') return <div className="obs-overlay h-screen w-full"><PinWidget p={parsedParams}/></div>;
  if (slug === 'chat-overlay') return <ChatOverlayWidget searchParams={parsedParams} />;
  if (slug === 'sub-counter') return <SubCounterWidget searchParams={parsedParams} />;
  if (slug === 'qr-tip') return <QrTipWidget searchParams={parsedParams} />;

  notFound();
}

