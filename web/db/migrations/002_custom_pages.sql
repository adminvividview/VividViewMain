-- New pages built from sections in the CMS.
ALTER TABLE cms_items DROP CONSTRAINT IF EXISTS cms_items_kind_check;
ALTER TABLE cms_items ADD CONSTRAINT cms_items_kind_check CHECK (kind IN ('project', 'post', 'culture', 'custom'));
