import React, { useMemo, useState } from 'react';
import type { LiteraryWork, RelationCategory } from '../types/literature';
import type { SafeCharacterView, SafeRelationView } from '../engine/spoilerGuard';
import { Lock } from 'lucide-react';

interface CharacterGraphProps {
  work: LiteraryWork;
  characters: SafeCharacterView[];
  relations: SafeRelationView[];
  onSelectCharacter?: (characterId: string) => void;
}

const CATEGORY_COLORS: Record<RelationCategory, string> = {
  血缘家族: '#B07B32',
  情感羁绊: '#B84052',
  理念冲突: '#7A4C9E',
  师友同盟: '#2D6E56',
  社会阶层: '#3B648F',
};

export const CharacterGraph: React.FC<CharacterGraphProps> = ({
  work,
  characters,
  relations,
  onSelectCharacter,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedRelId, setSelectedRelId] = useState<string | null>(null);

  const visibleChars = useMemo(
    () => characters.filter((c) => c.introduced),
    [characters]
  );
  const hiddenCharsCount = characters.length - visibleChars.length;

  const unlockedRelations = useMemo(
    () => relations.filter((r) => r.unlocked),
    [relations]
  );
  const lockedRelationsCount = relations.length - unlockedRelations.length;

  const layout = useMemo(() => {
    const width = 700;
    const height = 430;
    const cx = width / 2;
    const cy = height / 2;
    const positions: Record<string, { x: number; y: number }> = {};

    if (visibleChars.length === 1) {
      positions[visibleChars[0].character.id] = { x: cx, y: cy };
    } else if (visibleChars.length > 1) {
      const coreIndex = visibleChars.findIndex((c) => c.character.importance === '核心');
      const ordered = [...visibleChars];
      if (coreIndex > 0) {
        const [core] = ordered.splice(coreIndex, 1);
        ordered.unshift(core);
      }

      if (ordered.length >= 4) {
        positions[ordered[0].character.id] = { x: cx, y: cy };
        const ring = ordered.slice(1);
        ring.forEach((item, idx) => {
          const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / ring.length;
          positions[item.character.id] = {
            x: cx + Math.cos(angle) * 245,
            y: cy + Math.sin(angle) * 155,
          };
        });
      } else {
        ordered.forEach((item, idx) => {
          const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / ordered.length;
          positions[item.character.id] = {
            x: cx + Math.cos(angle) * 190,
            y: cy + Math.sin(angle) * 125,
          };
        });
      }
    }
    return { width, height, positions };
  }, [visibleChars]);

  const activeRel = unlockedRelations.find((r) => r.relation.id === selectedRelId);
  const activeNode = visibleChars.find((c) => c.character.id === selectedNodeId);

  return (
    <div className="card stack-md">
      <div className="row-between">
        <div>
          <h3 className="serif" style={{ margin: '0 0 4px', fontSize: 18 }}>
            动态人物关系图谱
          </h3>
          <p className="small secondary" style={{ margin: 0 }}>
            仅展示当前进度已登场人物与已解锁关系（点击人物或连线查看防剧透解析）
          </p>
        </div>
        <div className="row-center">
          <span className="badge badge-safe">
            已解锁 {visibleChars.length}/{characters.length} 人物
          </span>
          <span className="badge badge-gold">
            已解锁 {unlockedRelations.length}/{relations.length} 关系
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="row-center small">
        {(Object.keys(CATEGORY_COLORS) as RelationCategory[]).map((cat) => (
          <span
            key={cat}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: 'var(--ink-secondary)',
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: CATEGORY_COLORS[cat],
                display: 'inline-block',
              }}
            />
            {cat}
          </span>
        ))}
      </div>

      <div
        style={{
          background: 'var(--bg-muted)',
          borderRadius: 12,
          border: '1px solid var(--border)',
          overflow: 'hidden',
        }}
      >
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{ width: '100%', height: 'auto', display: 'block', minHeight: 260 }}
          role="img"
          aria-label={`${work.title} 人物关系图`}
        >
          {/* Edges */}
          {unlockedRelations.map((rv) => {
            const p1 = layout.positions[rv.relation.fromId];
            const p2 = layout.positions[rv.relation.toId];
            if (!p1 || !p2) return null;
            const color = CATEGORY_COLORS[rv.relation.category];
            const isSelected = selectedRelId === rv.relation.id;
            const isConnectedToNode =
              selectedNodeId === rv.relation.fromId || selectedNodeId === rv.relation.toId;
            const opacity =
              selectedNodeId || selectedRelId
                ? isSelected || isConnectedToNode
                  ? 1
                  : 0.25
                : 0.85;
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;

            return (
              <g
                key={rv.relation.id}
                style={{ cursor: 'pointer', opacity }}
                onClick={() => {
                  setSelectedRelId(rv.relation.id);
                  setSelectedNodeId(null);
                }}
              >
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={color}
                  strokeWidth={isSelected ? 3.2 : 2}
                  strokeDasharray={rv.isRevealedTwist ? '6 3' : undefined}
                />
                <rect
                  x={mx - 54}
                  y={my - 11}
                  width={108}
                  height={22}
                  rx={11}
                  fill="var(--bg-elevated)"
                  stroke={color}
                  strokeWidth={isSelected ? 1.8 : 1}
                />
                <text
                  x={mx}
                  y={my + 4}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="var(--ink)"
                >
                  {rv.label.length > 9 ? rv.label.slice(0, 8) + '…' : rv.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {visibleChars.map((cv) => {
            const pos = layout.positions[cv.character.id];
            if (!pos) return null;
            const isCore = cv.character.importance === '核心';
            const isSelected = selectedNodeId === cv.character.id;
            const shortName =
              cv.character.name.length > 7
                ? cv.character.name.slice(0, 6) + '…'
                : cv.character.name;
            const boxW = Math.max(isCore ? 104 : 92, shortName.length * 14 + 26);
            const boxH = isCore ? 40 : 34;

            return (
              <g
                key={cv.character.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSelectedNodeId(cv.character.id);
                  setSelectedRelId(null);
                  onSelectCharacter?.(cv.character.id);
                }}
              >
                <rect
                  x={-boxW / 2}
                  y={-boxH / 2}
                  width={boxW}
                  height={boxH}
                  rx={boxH / 2}
                  fill={isCore ? 'var(--accent)' : 'var(--bg-elevated)'}
                  stroke={isSelected ? 'var(--gold)' : 'var(--accent)'}
                  strokeWidth={isSelected ? 3 : 2}
                />
                <text
                  textAnchor="middle"
                  y={4.5}
                  fontSize={isCore ? '13' : '12'}
                  fontWeight="700"
                  fill={isCore ? '#FAF7F2' : 'var(--ink)'}
                >
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected inspector */}
      {activeRel && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 10,
            background: 'var(--bg-muted)',
            borderLeft: `3px solid ${CATEGORY_COLORS[activeRel.relation.category]}`,
          }}
        >
          <div className="row-between" style={{ marginBottom: 4 }}>
            <strong>
              {characters.find((c) => c.character.id === activeRel.relation.fromId)?.character.name}{' '}
              ↔{' '}
              {characters.find((c) => c.character.id === activeRel.relation.toId)?.character.name}
              ：{activeRel.label}
            </strong>
            <span className="badge">{activeRel.relation.category}</span>
          </div>
          <p className="small secondary" style={{ margin: 0 }}>
            {activeRel.relation.description}
          </p>
        </div>
      )}

      {activeNode && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 10,
            background: 'var(--bg-muted)',
            borderLeft: '3px solid var(--accent)',
          }}
        >
          <div className="row-between" style={{ marginBottom: 4 }}>
            <strong>
              {activeNode.character.name} · {activeNode.character.safeRole}
            </strong>
            <span className="badge badge-safe">
              第 {activeNode.character.introChapter} {work.chapterUnit}登场
            </span>
          </div>
          <p className="small secondary" style={{ margin: 0 }}>
            初始特征：{activeNode.character.safeTraits.join(' · ')}
          </p>
        </div>
      )}

      {(hiddenCharsCount > 0 || lockedRelationsCount > 0) && (
        <div className="spoiler-lock">
          <div className="spoiler-lock-header">
            <Lock size={15} />
            <span>防剧透护盾生效中</span>
          </div>
          <p className="spoiler-lock-hint">
            当前隐藏了 {hiddenCharsCount} 位尚未登场的人物与 {lockedRelationsCount} 条后续关键关系。
            随着你在上方推进阅读章节（或切换至「已读完」），隐藏人物与反转关系将自动浮现。
          </p>
        </div>
      )}
    </div>
  );
};
