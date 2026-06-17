import type { AssetReference, AssetType } from './manifest';
import type { TemplateDefinition } from './registry';

export interface AssetMap {
  byId: Map<string, AssetReference>;
  byType: Map<AssetType, AssetReference[]>;
  duplicateIds: string[];
}

export function resolveAssetRefs(assets: AssetReference[]): AssetMap {
  const byId = new Map<string, AssetReference>();
  const byType = new Map<AssetType, AssetReference[]>();
  const seen = new Set<string>();
  const duplicateIds: string[] = [];

  for (const asset of assets) {
    if (seen.has(asset.id)) {
      duplicateIds.push(asset.id);
    } else {
      byId.set(asset.id, asset);
    }
    seen.add(asset.id);

    const typeList = byType.get(asset.type);
    if (typeList) {
      typeList.push(asset);
    } else {
      byType.set(asset.type, [asset]);
    }
  }

  return { byId, byType, duplicateIds };
}

export function getTemplateAsset(
  template: Pick<TemplateDefinition, 'assets'>,
  assetId: string,
): AssetReference | undefined {
  if (!template.assets) return undefined;
  return template.assets.find((a) => a.id === assetId);
}

export function getTemplateAssetsByType(
  template: Pick<TemplateDefinition, 'assets'>,
  type: AssetType,
): AssetReference[] {
  if (!template.assets) return [];
  return template.assets.filter((a) => a.type === type);
}
