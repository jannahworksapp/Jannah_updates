/* @ts-self-types="./cadkit_wasm.d.ts" */

/**
 * A parsed drawing. Call `free()` when done to release its memory.
 */
export class CadDocument {
    static __wrap(ptr) {
        const obj = Object.create(CadDocument.prototype);
        obj.__wbg_ptr = ptr;
        CadDocumentFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        CadDocumentFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_caddocument_free(ptr, 0);
    }
    /**
     * Converts drawing coordinates, block definitions, linetype dash patterns, and fixed text
     * heights in-place to `unit` (e.g. `"mm"`, `"meter"`, `"ft"`), returning the scale factor.
     * @param {string} unit
     * @returns {number}
     */
    convertUnits(unit) {
        const ptr0 = passStringToWasm0(unit, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.caddocument_convertUnits(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0];
    }
    /**
     * Expands `Insert` block references in-place across all models into world-space entities.
     * Returns `{ truncated, work }`.
     * @returns {any}
     */
    explodeInserts() {
        const ret = wasm.caddocument_explodeInserts(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Reads CityGML 2.0 XML bytes directly into a format-neutral `CadDocument`, optionally
     * filtering geometry to `lod`. `options` may be a JS `ReadOptions` object or JSON string.
     * @param {Uint8Array} bytes
     * @param {number | null} [lod]
     * @param {any | null} [options]
     * @returns {CadDocument}
     */
    static fromCityGml(bytes, lod, options) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.caddocument_fromCityGml(ptr0, len0, isLikeNone(lod) ? 0xFFFFFF : lod, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return CadDocument.__wrap(ret[0]);
    }
    /**
     * Constructs a format-neutral document from its JSON string representation.
     * @param {string} text
     * @returns {CadDocument}
     */
    static fromJsonString(text) {
        const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.caddocument_fromJsonString(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return CadDocument.__wrap(ret[0]);
    }
    /**
     * Summary: format, version, application, units, models with entity counts, layer and
     * warning counts.
     * @returns {DocumentInfo}
     */
    info() {
        const ret = wasm.caddocument_info(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Layers as an array of `{name, color, visible, frozen, locked}`.
     * @returns {LayerInfo[]}
     */
    layers() {
        const ret = wasm.caddocument_layers(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Picks an entity with metadata capped before copying or JSON conversion.
     * `maxOutputBytes` bounds the complete UTF-8 JSON result (up to 64 KiB).
     * Work exhaustion throws `limit_exceeded`; a missing hit alone returns null.
     * Existing `pickEntity` remains available for callers needing full metadata.
     * @param {number} model
     * @param {number} wx
     * @param {number} wy
     * @param {number} tolerance
     * @param {BoundedPickOptions} options
     * @param {boolean | null} [include_hidden_layers]
     * @returns {BoundedPickedEntity | null}
     */
    pickEntityBounded(model, wx, wy, tolerance, options, include_hidden_layers) {
        const ret = wasm.caddocument_pickEntityBounded(this.__wbg_ptr, model, wx, wy, tolerance, options, isLikeNone(include_hidden_layers) ? 0xFFFFFF : include_hidden_layers ? 1 : 0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Picks the closest visible entity in `model` within `tolerance` world units of `(wx, wy)`,
     * returning a compact summary object or `null` when nothing hits.
     * @param {number} model
     * @param {number} wx
     * @param {number} wy
     * @param {number} tolerance
     * @param {boolean | null} [include_hidden_layers]
     * @param {PickOptions | null} [options]
     * @returns {PickedEntity | null}
     */
    pickEntity(model, wx, wy, tolerance, include_hidden_layers, options) {
        const ret = wasm.caddocument_pickEntity(this.__wbg_ptr, model, wx, wy, tolerance, isLikeNone(include_hidden_layers) ? 0xFFFFFF : include_hidden_layers ? 1 : 0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Returns JSON with XML and diagnostics; metadata-only fallback must be explicit.
     * @param {string} srs_name
     * @param {number} lod
     * @param {boolean} metadata_only
     * @returns {string}
     */
    toCityGmlWithReport(srs_name, lod, metadata_only) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(srs_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.caddocument_toCityGmlWithReport(this.__wbg_ptr, ptr0, len0, lod, metadata_only);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * Exports generic CityGML 2.0 geometry with an explicit CRS and LoD without axis or CRS transformation.
     * @param {string} srs_name
     * @param {number} lod
     * @returns {Uint8Array}
     */
    toCityGml(srs_name, lod) {
        const ptr0 = passStringToWasm0(srs_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.caddocument_toCityGml(this.__wbg_ptr, ptr0, len0, lod);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v2;
    }
    /**
     * Writes DGN V8 bytes using `seed`; `options` may be a JS object or a JSON string following
     * the Rust `dgn::WriteOptions` contract.
     * @param {Uint8Array} seed
     * @param {DgnWriteOptions | string | null} [options]
     * @returns {Uint8Array}
     */
    toDgn(seed, options) {
        const ptr0 = passArray8ToWasm0(seed, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.caddocument_toDgn(this.__wbg_ptr, ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v2;
    }
    /**
     * Writes the drawing as DXF bytes with an optional legacy 8-bit `codepage` (such as
     * `"windows-1254"` or `"DOS857"`).
     * @param {string | null} [version]
     * @param {string | null} [codepage]
     * @returns {Uint8Array}
     */
    toDxfBytes(version, codepage) {
        var ptr0 = isLikeNone(version) ? 0 : passStringToWasm0(version, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len0 = WASM_VECTOR_LEN;
        var ptr1 = isLikeNone(codepage) ? 0 : passStringToWasm0(codepage, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len1 = WASM_VECTOR_LEN;
        const ret = wasm.caddocument_toDxfBytes(this.__wbg_ptr, ptr0, len0, ptr1, len1);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v3 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v3;
    }
    /**
     * Writes the drawing as ASCII DXF. `version` is `"r12"`, `"r2000"`, `"r2004"`, `"r2007"`,
     * `"r2010"`, `"r2013"` or `"r2018"` (default).
     * @param {string | null} [version]
     * @returns {string}
     */
    toDxf(version) {
        let deferred3_0;
        let deferred3_1;
        try {
            var ptr0 = isLikeNone(version) ? 0 : passStringToWasm0(version, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len0 = WASM_VECTOR_LEN;
            const ret = wasm.caddocument_toDxf(this.__wbg_ptr, ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * The full document as a JS object (so `JSON.stringify(doc)` works).
     * @returns {any}
     */
    toJSON() {
        const ret = wasm.caddocument_toJSON(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * The full document as JSON text.
     * @param {boolean} pretty
     * @returns {string}
     */
    toJsonString(pretty) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.caddocument_toJsonString(this.__wbg_ptr, pretty);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Renders a complete SVG within a required UTF-8 byte budget, including markup.
     * Throws `limit_exceeded` before growing a generated SVG buffer past the cap,
     * or when the work budget is exhausted. Never returns a truncated drawing.
     * @param {BoundedSvgOptions} options
     * @returns {string}
     */
    toSvgBounded(options) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.caddocument_toSvgBounded(this.__wbg_ptr, options);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Renders one model as SVG. Options: `model`, `widthPx`, `strokePx`, `background`
     * (CSS color, or `null`/`"none"` for transparent), `text`, `images`, `expandBlocks`,
     * `includeHiddenLayers`.
     * @param {SvgOptions | null} [options]
     * @returns {string}
     */
    toSvg(options) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.caddocument_toSvg(this.__wbg_ptr, isLikeNone(options) ? 0 : addToExternrefTable0(options));
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Warnings as an array of `{code, message, offset}`.
     * @returns {WarningInfo[]}
     */
    warnings() {
        const ret = wasm.caddocument_warnings(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
}
if (Symbol.dispose) CadDocument.prototype[Symbol.dispose] = CadDocument.prototype.free;

/**
 * Native CityGML 2.0 document preserving the object graph, IDs, references, and XML extensions.
 */
export class CityGmlDocument {
    static __wrap(ptr) {
        const obj = Object.create(CityGmlDocument.prototype);
        obj.__wbg_ptr = ptr;
        CityGmlDocumentFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        CityGmlDocumentFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_citygmldocument_free(ptr, 0);
    }
    /**
     * Constructs and validates a typed native `CityGmlDocument` from its JSON string.
     * @param {string} text
     * @returns {CityGmlDocument}
     */
    static fromJsonString(text) {
        const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.citygmldocument_fromJsonString(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return CityGmlDocument.__wrap(ret[0]);
    }
    /**
     * Local TKGM checks; requires city-model-tender or digital-building-registration.
     * Never establishes official acceptance.
     * @param {string} profile
     * @returns {any}
     */
    preflightTkgm(profile) {
        const ptr0 = passStringToWasm0(profile, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.citygmldocument_preflightTkgm(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Projects native CityGML geometry into a neutral `CadDocument`, optionally filtered to `lod`.
     * @param {number | null} [lod]
     * @returns {CadDocument}
     */
    toDocument(lod) {
        const ret = wasm.citygmldocument_toDocument(this.__wbg_ptr, isLikeNone(lod) ? 0xFFFFFF : lod);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return CadDocument.__wrap(ret[0]);
    }
    /**
     * Serializes UTF-8 CityGML 2.0 XML bytes; `options` may be a JS object or JSON string
     * following the Rust `gml::ValidationOptions` contract.
     * @param {GmlValidationOptions | string | null} [options]
     * @returns {Uint8Array}
     */
    toGml(options) {
        const ret = wasm.citygmldocument_toGml(this.__wbg_ptr, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Serializes the lossless native model to an editable JSON string.
     * @returns {string}
     */
    toJsonString() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.citygmldocument_toJsonString(this.__wbg_ptr);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Runs structural and geometric validation checks and returns summary counters (`ValidationOptions` object or JSON).
     * @param {GmlValidationOptions | string | null} [options]
     * @returns {any}
     */
    validate(options) {
        const ret = wasm.citygmldocument_validate(this.__wbg_ptr, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
}
if (Symbol.dispose) CityGmlDocument.prototype[Symbol.dispose] = CityGmlDocument.prototype.free;

/**
 * Detects the drawing format from the file header.
 *
 * Returns `"dwg"`, `"dxf"`, `"dgn_v7"`, `"dgn_v8"`, or `"city_gml"`, or `undefined` when unrecognised.
 * @param {Uint8Array} bytes
 * @returns {string | undefined}
 */
export function detect(bytes) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.detect(ptr0, len0);
    let v2;
    if (ret[0] !== 0) {
        v2 = getStringFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    }
    return v2;
}

/**
 * Inspects a drawing header without decoding full entity streams.
 *
 * `options` may be an object (`ReadOptions`) or a JSON string.
 * @param {Uint8Array} bytes
 * @param {ReadOptions | string | null} [options]
 * @returns {Summary}
 */
export function inspect(bytes, options) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.inspect(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Reads a drawing. `options` may contain `keepRaw`, `codepage`, `maxInputBytes`,
 * `maxDecompressedBytes`, `maxObjects` and `maxDepth` (either as a JS object or JSON string).
 * Defaults are conservative for wasm32: 512 MiB input, 1 GiB decompressed, 5 million objects, depth 64.
 * @param {Uint8Array} bytes
 * @param {ReadOptions | string | null} [options]
 * @returns {CadDocument}
 */
export function read(bytes, options) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.read(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return CadDocument.__wrap(ret[0]);
}

/**
 * Reads CityGML 2.0 bytes into a lossless native `CityGmlDocument`; `options` may be a JS
 * object or a JSON string following the Rust `ReadOptions` contract.
 * @param {Uint8Array} bytes
 * @param {ReadOptions | string | null} [options]
 * @returns {CityGmlDocument}
 */
export function readCityGml(bytes, options) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.readCityGml(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return CityGmlDocument.__wrap(ret[0]);
}

/**
 * Copies a DGN V8 seed without its model's drawing content and without the document
 * properties that name people or organisations. `options` follows the Rust
 * `dgn::StripSeedOptions` contract (object or JSON string, camelCase accepted; an unknown key
 * is a `bad_argument` error); `readOptions` sets the read limits as for [`read`]. Returns
 * `{ seed, report }`; the report counts what was removed and what remains. Names in the kept
 * tables remain: review them before handing the seed on. The result is not anonymous.
 * @param {Uint8Array} seed
 * @param {DgnStripSeedOptions | string | null} [options]
 * @param {ReadOptions | string | null} [read_options]
 * @returns {StrippedDgnSeed}
 */
export function stripDgnSeed(seed, options, read_options) {
    const ptr0 = passArray8ToWasm0(seed, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.stripDgnSeed(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options), isLikeNone(read_options) ? 0 : addToExternrefTable0(read_options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_is_falsy_16bd49b68658263e: function(arg0) {
            const ret = !arg0;
            return ret;
        },
        __wbg___wbindgen_is_null_e343b7d08827ba72: function(arg0) {
            const ret = arg0 === null;
            return ret;
        },
        __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
            const val = arg0;
            const ret = typeof(val) === 'object' && val !== null;
            return ret;
        },
        __wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {
            const ret = typeof(arg0) === 'string';
            return ret;
        },
        __wbg___wbindgen_is_undefined_8865fb403f8fe9d8: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'number' ? obj : undefined;
            getDataViewMemory0().setFloat64(arg0 + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, !isLikeNone(ret), true);
        },
        __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_get_31af05bd4842a84f: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.get(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_get_unchecked_288889d017702237: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_isArray_e15a2ff68ffdbef2: function(arg0) {
            const ret = Array.isArray(arg0);
            return ret;
        },
        __wbg_length_78dac82682e59660: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_length_d4bdea10311bd9cf: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_new_343a093a3c2ffb4e: function(arg0, arg1) {
            const ret = new Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_617a8cdb8bb1130e: function() {
            const ret = new Object();
            return ret;
        },
        __wbg_new_from_slice_9a868026ffa4208a: function(arg0, arg1) {
            const ret = new Uint8Array(getArrayU8FromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_now_aa4ccb83129e9e55: function() {
            const ret = Date.now();
            return ret;
        },
        __wbg_parse_0fc53dead14b3b42: function() { return handleError(function (arg0, arg1) {
            const ret = JSON.parse(getStringFromWasm0(arg0, arg1));
            return ret;
        }, arguments); },
        __wbg_set_145a351398b48c65: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = Reflect.set(arg0, arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_stringify_52ff602c1cc4fbb6: function() { return handleError(function (arg0) {
            const ret = JSON.stringify(arg0);
            return ret;
        }, arguments); },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./cadkit_wasm_bg.js": import0,
    };
}

const CadDocumentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_caddocument_free(ptr, 1));
const CityGmlDocumentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_citygmldocument_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

function getStringFromWasm0(ptr, len) {
    return decodeText(ptr >>> 0, len);
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
    numBytesDecoded += len;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
        cachedTextDecoder.decode();
        numBytesDecoded = len;
    }
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;


    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('cadkit_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
