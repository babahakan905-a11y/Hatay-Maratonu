import { resolveMusicAssetUrl } from './music';
import type { CharacterId } from './types';

export type DialogueSpeakerRole = 'player' | 'npc';

export interface VoiceDialogueClip {
  id: string;
  fileName: string;
  durationSec: number;
  defaultRole: DialogueSpeakerRole;
  text: string;
  gender: 'male' | 'female';
}

export interface ConversationLine {
  clip: VoiceDialogueClip;
  speakerRole: DialogueSpeakerRole;
  speakerLabel: string;
  text: string;
  audioUrl: string;
  durationSec: number;
}

export interface SpeakingGesturePose {
  leftArmX: number;
  leftArmZ: number;
  leftElbowZ: number;
  leftHandTwist: number;
  rightArmX: number;
  rightArmZ: number;
  rightElbowZ: number;
  rightHandTwist: number;
  headNodX: number;
  headYawY: number;
  chestYawY: number;
  mouthOpen: number;
}

export const VOICE_DIALOGUE_CLIPS = {
  antakya_welcome_f: {
    id: 'antakya_welcome_f',
    fileName: 'Generated_Audio_December_16__2026_-_3_31PM_9ab0b582.wav',
    durationSec: 4.58,
    defaultRole: 'npc',
    gender: 'female',
    text: "Kadim şehrimiz Hatay'ın Antakya ilçesine hoş geldiniz. Burası tarihin buram buram koktuğu, kardeşliğin ve medeniyetin kalbi Antakya.",
  },
  antakya_craft_m: {
    id: 'antakya_craft_m',
    fileName: 'Generated_Audio_December_16__2026_-_3_32PM_6ef039fe.wav',
    durationSec: 3.19,
    defaultRole: 'npc',
    gender: 'male',
    text: "Bu oyunu hazırlarken, Antakya'nın tarihi dokularını, o güzelliklerini ince ince işleyerek hazırladık.",
  },
  kanka_hi: {
    id: 'kanka_hi',
    fileName: 'Generated_Audio_December_16__2026_-_3_33PM_713d1032.wav',
    durationSec: 0.58,
    defaultRole: 'player',
    gender: 'male',
    text: 'Merhaba kanka, nasılsın?',
  },
  kanka_good_you: {
    id: 'kanka_good_you',
    fileName: 'Generated_Audio_December_16__2026_-_3_34PM_2200c786.wav',
    durationSec: 0.54,
    defaultRole: 'npc',
    gender: 'male',
    text: 'İyiyim kanka, sen?',
  },
  kanka_same: {
    id: 'kanka_same',
    fileName: 'Generated_Audio_December_16__2026_-_3_34PM__1__94cf39d0.wav',
    durationSec: 1.03,
    defaultRole: 'player',
    gender: 'male',
    text: 'Ben de iyiyim kanka, her zamanki gibi.',
  },
  kanka_glad_bye: {
    id: 'kanka_glad_bye',
    fileName: 'Generated_Audio_December_16__2026_-_3_35PM_df02389d.wav',
    durationSec: 1.24,
    defaultRole: 'npc',
    gender: 'male',
    text: 'İyi olmana sevindim kanka. Sonra görüşürüz.',
  },
  yaren_naber: {
    id: 'yaren_naber',
    fileName: 'Generated_Audio_December_16__2026_-_3_36PM_9833c998.wav',
    durationSec: 0.43,
    defaultRole: 'npc',
    gender: 'female',
    text: 'Naber Furkan?',
  },
  furkan_iyiyim_yaren: {
    id: 'furkan_iyiyim_yaren',
    fileName: 'Generated_Audio_December_16__2026_-_3_36PM__1__2b20b65a.wav',
    durationSec: 0.65,
    defaultRole: 'player',
    gender: 'male',
    text: "İyiyim Yaren'cim, sen?",
  },
  yaren_isin_var_mi: {
    id: 'yaren_isin_var_mi',
    fileName: 'Generated_Audio_December_16__2026_-_3_37PM_e17aa22f.wav',
    durationSec: 1.07,
    defaultRole: 'npc',
    gender: 'female',
    text: 'Ben de iyiyim Furkancım. İşin var mı?',
  },
  furkan_aksam_ararim: {
    id: 'furkan_aksam_ararim',
    fileName: 'Generated_Audio_December_16__2026_-_3_39PM_962dbfff.wav',
    durationSec: 1.68,
    defaultRole: 'player',
    gender: 'male',
    text: 'Evet. Şimdi bir yere gitmem gerekiyor ama akşam seni ararım.',
  },
  yaren_bay: {
    id: 'yaren_bay',
    fileName: 'Generated_Audio_December_16__2026_-_3_40PM_c8b9bd22.wav',
    durationSec: 1.73,
    defaultRole: 'npc',
    gender: 'female',
    text: 'Tamam Furkancım, kendine iyi bak. Bay!',
  },
} as const satisfies Record<string, VoiceDialogueClip>;

export const ALL_VOICE_CLIPS: readonly VoiceDialogueClip[] = Object.values(
  VOICE_DIALOGUE_CLIPS,
);

export function resolveVoiceClipUrl(
  clip: VoiceDialogueClip,
  baseUrl?: string,
): string {
  return resolveMusicAssetUrl(clip.fileName, baseUrl);
}

/**
 * Selects a multi-turn spoken Turkish dialogue sequence between the player's
 * controlled hero and a nearby NPC using the 11 attached user voice recordings.
 */
export function selectNpcConversation(params: {
  playerId: CharacterId;
  playerName: string;
  playerIsFemale: boolean;
  npcId: CharacterId;
  npcName: string;
  npcIsFemale: boolean;
  interactionIndex: number;
  baseUrl?: string;
}): ConversationLine[] {
  const {
    playerName,
    playerIsFemale,
    npcName,
    npcIsFemale,
    interactionIndex,
    baseUrl,
  } = params;

  const toLine = (
    clip: VoiceDialogueClip,
    speakerRole: DialogueSpeakerRole,
    speakerLabel: string,
  ): ConversationLine => ({
    clip,
    speakerRole,
    speakerLabel,
    text: clip.text,
    audioUrl: resolveVoiceClipUrl(clip, baseUrl),
    durationSec: clip.durationSec,
  });

  // Every 3rd interaction (or 2nd interaction for scenic guide variety), play the Antakya heritage dialogue
  if (interactionIndex % 3 === 1) {
    if (npcIsFemale && !playerIsFemale) {
      return [
        toLine(VOICE_DIALOGUE_CLIPS.antakya_welcome_f, 'npc', npcName),
        toLine(VOICE_DIALOGUE_CLIPS.antakya_craft_m, 'player', playerName),
      ];
    }
    if (!npcIsFemale && playerIsFemale) {
      return [
        toLine(VOICE_DIALOGUE_CLIPS.antakya_welcome_f, 'player', playerName),
        toLine(VOICE_DIALOGUE_CLIPS.antakya_craft_m, 'npc', npcName),
      ];
    }
    return npcIsFemale
      ? [toLine(VOICE_DIALOGUE_CLIPS.antakya_welcome_f, 'npc', npcName)]
      : [toLine(VOICE_DIALOGUE_CLIPS.antakya_craft_m, 'npc', npcName)];
  }

  // Female NPC & hero friendly chat ("Naber Furkan? / İyiyim Yaren'cim...")
  if (npcIsFemale !== playerIsFemale) {
    const npcSpeaksYaren = npcIsFemale;
    const femaleRole: DialogueSpeakerRole = npcSpeaksYaren ? 'npc' : 'player';
    const maleRole: DialogueSpeakerRole = npcSpeaksYaren ? 'player' : 'npc';
    const femaleLabel = npcSpeaksYaren ? npcName : playerName;
    const maleLabel = npcSpeaksYaren ? playerName : npcName;

    return [
      toLine(VOICE_DIALOGUE_CLIPS.yaren_naber, femaleRole, femaleLabel),
      toLine(VOICE_DIALOGUE_CLIPS.furkan_iyiyim_yaren, maleRole, maleLabel),
      toLine(VOICE_DIALOGUE_CLIPS.yaren_isin_var_mi, femaleRole, femaleLabel),
      toLine(VOICE_DIALOGUE_CLIPS.furkan_aksam_ararim, maleRole, maleLabel),
      toLine(VOICE_DIALOGUE_CLIPS.yaren_bay, femaleRole, femaleLabel),
    ];
  }

  // Buddy/Kanka conversation ("Merhaba kanka, nasılsın?...")
  return [
    toLine(VOICE_DIALOGUE_CLIPS.kanka_hi, 'player', playerName),
    toLine(VOICE_DIALOGUE_CLIPS.kanka_good_you, 'npc', npcName),
    toLine(VOICE_DIALOGUE_CLIPS.kanka_same, 'player', playerName),
    toLine(VOICE_DIALOGUE_CLIPS.kanka_glad_bye, 'npc', npcName),
  ];
}

/**
 * Computes expressive conversational hand, arm, head, and mouth pose curves
 * driven by speech elapsed time so speakers gesture naturally instead of standing stiff.
 */
export function computeSpeakingGesturePose(
  talkTime: number,
  emphasis = 1.0,
): SpeakingGesturePose {
  const t = Math.max(0, talkTime);
  const amp = Math.max(0.25, Math.min(1.4, emphasis));

  // Alternating conversational beats (right hand emphasizes phrases, left hand balances)
  const beatPrimary = Math.sin(t * 4.2);
  const beatSecondary = Math.sin(t * 2.6 + 1.15);
  const microPulse = Math.sin(t * 7.8) * 0.16;

  // Chest-space shoulder forward/up lift (negative X angle lifts downward arm forward toward +Z)
  const rightArmX = -(0.68 + Math.max(-0.2, beatPrimary) * 0.34 + microPulse * 0.45) * amp;
  const leftArmX = -(0.52 + Math.max(-0.2, beatSecondary) * 0.28 - microPulse * 0.35) * amp;

  // Outward/inward open-hand sweep around chest Y
  const rightArmZ = (0.14 + beatPrimary * 0.16) * amp;
  const leftArmZ = -(0.12 + beatSecondary * 0.14) * amp;

  // Forearm bends inward/upward to gesture in front of torso
  const rightElbowZ = (0.64 + Math.sin(t * 4.2 - 0.5) * 0.28) * amp;
  const leftElbowZ = -(0.54 + Math.sin(t * 2.6 + 0.65) * 0.24) * amp;

  // Wrist/palm open-palm rotation
  const rightHandTwist = Math.sin(t * 5.2) * 0.36 * amp;
  const leftHandTwist = Math.sin(t * 3.9 + 0.9) * 0.3 * amp;

  // Subtle conversational head nod & engagement turn
  const headNodX = Math.sin(t * 3.4) * 0.08 * amp;
  const headYawY = Math.sin(t * 1.9 + 0.4) * 0.11 * amp;
  const chestYawY = Math.sin(t * 1.6) * 0.06 * amp;

  // Syllable cadence mouth opening (0..1)
  const syllable = Math.abs(Math.sin(t * 12.6)) * 0.72 + Math.abs(Math.sin(t * 7.3 + 0.8)) * 0.28;
  const mouthOpen = Math.min(1, syllable * amp);

  return {
    leftArmX,
    leftArmZ,
    leftElbowZ,
    leftHandTwist,
    rightArmX,
    rightArmZ,
    rightElbowZ,
    rightHandTwist,
    headNodX,
    headYawY,
    chestYawY,
    mouthOpen,
  };
}
