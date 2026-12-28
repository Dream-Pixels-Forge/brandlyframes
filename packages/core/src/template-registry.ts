/**
 * `brandlyframes/template-registry` subpath — versioned composition
 * blueprints (BF-302 marketplace + BF-481 template gallery). Re-exported
 * from `@brandlyframes/core-registry`; registry is DOM-free and
 * network-free.
 */
export {
  registerTemplate,
  getTemplate,
  listTemplates,
  clearTemplates,
  type Template,
} from '@brandlyframes/core-registry';