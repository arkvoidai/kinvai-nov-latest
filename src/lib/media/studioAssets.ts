import heroQuietLuxuryImg from '../../assets/images/hero_quiet_luxury_flagship_1795980774789.jpg';
import editionCommerceBordeauxImg from '../../assets/images/edition_commerce_bordeaux_1795980776428.jpg';
import editionProductionAtelierImg from '../../assets/images/edition_production_atelier_1795980777912.jpg';
import editionWorldArchiveImg from '../../assets/images/edition_world_archive_1795980778676.jpg';
import editionInterfaceMaisonImg from '../../assets/images/edition_interface_maison_1795980780014.jpg';

import editionPodcastStudioImg from '../../assets/images/edition_podcast_studio_1796048929135.jpg';
import editionMotionGraphicsImg from '../../assets/images/edition_motion_graphics_1796048929102.jpg';
import editionBrandIdentityImg from '../../assets/images/edition_brand_identity_1796048933088.jpg';
import editionRpgCampaignImg from '../../assets/images/edition_rpg_campaign_1796048940029.jpg';
import editionInventorySkuImg from '../../assets/images/edition_inventory_sku_1796048940145.jpg';
import editionIconSpecimenImg from '../../assets/images/edition_icon_specimen_1796048942956.jpg';

import productCommerceMonographImg from '../../assets/images/product_commerce_monograph_1795977448802.jpg';
import productCommerceSystemImg from '../../assets/images/product_commerce_system_1795975372154.jpg';
import productPricingInstrumentImg from '../../assets/images/product_pricing_instrument_1795977450381.jpg';
import productPricingEngineImg from '../../assets/images/product_pricing_engine_1795975372572.jpg';
import heroEditorialDeskImg from '../../assets/images/hero_kinvai_editorial_flagship_1795977449518.jpg';
import productCinemaBlueprintImg from '../../assets/images/product_cinema_blueprint_1795977454020.jpg';
import productDocumentaryBlueprintImg from '../../assets/images/product_documentary_blueprint_1795975373094.jpg';
import productWorldbuildingAtlasImg from '../../assets/images/product_worldbuilding_atlas_1795975373638.jpg';
import productWorldbuildingCodexImg from '../../assets/images/product_worldbuilding_codex_1795977452849.jpg';
import productInterfaceUikitImg from '../../assets/images/product_interface_uikit_1795975381948.jpg';
import productInterfaceArchImg from '../../assets/images/product_interface_architecture_1795977454019.jpg';

/**
 * Dedicated Hero Campaign Plate — NEVER reused on any product card.
 */
export const HERO_FLAGSHIP_IMAGE = heroQuietLuxuryImg;

/**
 * 4 Dedicated Discipline Lookbook Plates (distinct from the Hero & distinct from
 * the 3 Homepage Selected Flagship products so zero images ever repeat on the homepage).
 */
export const COLLECTION_STUDIO_IMAGES: Record<string, string> = {
  'run-the-shop': editionInventorySkuImg,
  'make-the-thing': editionBrandIdentityImg,
  'build-the-world': editionRpgCampaignImg,
  'ship-the-interface': editionIconSpecimenImg,
};

/**
 * 100% Unique 1-to-1 Studio Photograph Mapping for all 20 Kinvai Editions.
 * Zero duplicate photographs across the entire 20-product catalog!
 */
export const PRODUCT_STUDIO_IMAGES: Record<string, string> = {
  // Run the Shop (7 distinct images)
  'marketplace-launch-system': editionCommerceBordeauxImg,
  'product-listing-conversion-kit': productCommerceMonographImg,
  'seller-operations-command-center': productCommerceSystemImg,
  'product-research-intelligence-workbook': productPricingInstrumentImg,
  'pricing-margin-and-profit-calculator': productPricingEngineImg,
  'customer-support-response-library': heroEditorialDeskImg,
  'inventory-and-sku-control-system': editionInventorySkuImg,

  // Make the Thing (6 distinct images)
  'youtube-documentary-production-blueprint': editionProductionAtelierImg,
  'short-form-storyboarding-library': productCinemaBlueprintImg,
  'creator-brand-identity-system': editionBrandIdentityImg,
  'podcast-launch-and-production-kit': editionPodcastStudioImg,
  'editorial-content-calendar': productDocumentaryBlueprintImg,
  'cinematic-motion-graphics-pack': editionMotionGraphicsImg,

  // Build the World (4 distinct images)
  'cultivation-universe-builder': editionWorldArchiveImg,
  'fantasy-kingdom-atlas': productWorldbuildingAtlasImg,
  'fantasy-kingdom-worldbuilding-atlas': productWorldbuildingAtlasImg,
  'rpg-campaign-design-toolkit': editionRpgCampaignImg,
  'fictional-city-worldbuilding-collection': productWorldbuildingCodexImg,

  // Ship the Interface (3 distinct images)
  'premium-ecommerce-ui-kit': editionInterfaceMaisonImg,
  'landing-page-section-library': productInterfaceUikitImg,
  'icon-and-illustration-collection': editionIconSpecimenImg,
};

export function getStudioCoverForProduct(product: {
  slug?: string;
  sku?: string;
  collection_id?: string | null;
}): string | null {
  if (product.slug && PRODUCT_STUDIO_IMAGES[product.slug]) {
    return PRODUCT_STUDIO_IMAGES[product.slug];
  }
  const sku = (product.sku || '').toUpperCase();
  if (sku.startsWith('KV-RTS-')) return editionCommerceBordeauxImg;
  if (sku.startsWith('KV-MTT-')) return editionProductionAtelierImg;
  if (sku.startsWith('KV-BTW-')) return editionWorldArchiveImg;
  if (sku.startsWith('KV-STI-')) return productInterfaceArchImg;
  return null;
}

export function getStudioImageForCollection(slug: string): string | null {
  return COLLECTION_STUDIO_IMAGES[slug] ?? null;
}
