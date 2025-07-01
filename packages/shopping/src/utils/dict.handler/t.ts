enum STRUCTURE {
	DEFAULT = 0,
	OBJECT = 1,
	ARRAY = 2
}

enum FIELD {
	DEFAULT = 'default',
	STRUCTURE = 'structure',
	VTN = 'valueToNumber',
	L = 'label',
	V = 'value'
}

interface ConfigOptions {
	[FIELD.DEFAULT]: boolean
	[FIELD.STRUCTURE]: STRUCTURE
	[FIELD.VTN]: boolean
}

type DictItem<C extends ConfigOptions, VTN = C[FIELD.VTN]> = {
	[FIELD.L]: string | undefined
	[FIELD.V]: VTN extends true ? number | string : string | undefined
}

type ObjectDictOptions<
	S extends string,
	O extends ConfigOptions,
	VTN = O[FIELD.VTN]
> = S extends `${infer Key},${infer Rest}`
	? { [K in Key]: Record<string, VTN extends true ? number | string : string | undefined> } & ObjectDictOptions<
			Rest,
			O
	  >
	: S extends `${infer Key}`
	? { [K in Key]: Record<string, VTN extends true ? number | string : string | undefined> }
	: {}

type ArrayItem<C extends ConfigOptions, D = C[FIELD.DEFAULT], VTN = C[FIELD.VTN]> = D extends true
	? { [FIELD.DEFAULT]: VTN extends true ? number | string : string | undefined; items: Partial<DictItem<C>>[] }
	: Partial<DictItem<C>>[]

type ArrayDictOptions<S extends string, O extends ConfigOptions> = S extends `${infer Key},${infer Rest}`
	? { [K in Key]: ArrayItem<O> } & ArrayDictOptions<Rest, O>
	: S extends `${infer Key}`
	? { [K in Key]: ArrayItem<O> }
	: {}

type InterStructure<K extends string, CO extends ConfigOptions, S = CO[FIELD.STRUCTURE]> = S extends STRUCTURE.OBJECT
	? ObjectDictOptions<K, CO>
	: S extends STRUCTURE.ARRAY
	? ObjectDictOptions<K, CO> & { map: ArrayDictOptions<K, CO> }
	: ArrayDictOptions<K, CO>

const DictHandler = <K extends string, C extends ConfigOptions>(keys: K, options?: Partial<C>) => {
	return {} as InterStructure<K, C>
}

const dict = DictHandler('key1')

export type {}
