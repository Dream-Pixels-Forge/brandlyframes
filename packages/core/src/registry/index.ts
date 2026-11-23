/**
 * Composition registry (BF-002) + Zod props validation (BF-008) — re-exported
 * from {@link @brandlyframes/core-registry}.
 * Kept as a re-export shim so existing `brandlyframes` callers keep working
 * during the expand–contract migration of the monolithic core package.
 */
export { Composition } from '@brandlyframes/core-registry';
export {
  assertValidCompositionValues,
  clearCompositions,
  getCompositions,
  registerComposition,
  unregisterComposition,
  validateCompositionProps,
  type CalculateMetadataContext,
  type CalculateMetadataFunction,
  type CompositionComponent,
  type CompositionConfig,
  type CompositionMetadataOverride,
  type CompositionSchema,
  type RegisteredCalculateMetadata,
  type RegisteredComposition,
} from '@brandlyframes/core-registry';
export {
  resolveCompositionMetadata,
  type ResolvedCompositionMetadata,
} from '@brandlyframes/core-registry';