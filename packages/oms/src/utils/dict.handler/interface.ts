import { ObjectStructure, ObjectMapStructure } from '.'

type DictConfigProps<C extends DictConfigProps<C>> = {
	defaults?: C['structure'] extends typeof ObjectStructure ? undefined : boolean
	structure?: typeof ObjectStructure | typeof ObjectMapStructure
	valueToNumber?: boolean
}

type ValueToNumber<C extends DictConfigProps<C>> = C['valueToNumber'] extends true ? number : string | undefined

type DefaultItemStructure<C extends DictConfigProps<C>, ITEM = DictItemProps<C>[]> = C['defaults'] extends true
	? { default: ValueToNumber<C>; options: ITEM }
	: ITEM

type DictItemProps<C extends DictConfigProps<C>> = {
	label: string
	value: ValueToNumber<C>
	isDefaulted: boolean
}

type DictProps = Record<string, DictItemProps<DictConfigProps<{}>>[]>

type RestObjectDictProps<S extends string, C extends DictConfigProps<C>> = S extends `${infer Key},${infer Rest}`
	? {
			[K in Key]: Record<string, ValueToNumber<C>> | undefined
	  } & RestObjectDictProps<Rest, C>
	: S extends `${infer Key}`
	? {
			[K in Key]: Record<string, ValueToNumber<C>> | undefined
	  }
	: Record<string, ValueToNumber<C>>

type ObjectDictProps<S extends string, C extends DictConfigProps<C>> = C['structure'] extends typeof ObjectMapStructure
	? RestObjectDictProps<S, C>
	: S extends `${infer Key},${infer Rest}`
	? {
			[K in Key]: Record<string, ValueToNumber<C>> | undefined
	  } & RestObjectDictProps<Rest, C>
	: Record<string, ValueToNumber<C>>

type ObjectMapDictProps<
	Key extends string,
	C extends DictConfigProps<C>,
	T extends StringMapKeys<Key, C>
> = ObjectDictProps<Key, C> & {
	map: T
}

type RestStringMapKeys<
	S extends string,
	C extends DictConfigProps<C>,
	ITEM = DictItemProps<C>[]
> = S extends `${infer Key},${infer Rest}`
	? {
			[K in Key]: DefaultItemStructure<C> | undefined
	  } & RestStringMapKeys<Rest, C, ITEM>
	: S extends `${infer Key}`
	? { [K in Key]: DefaultItemStructure<C> | undefined }
	: Record<string, any>

type StringMapKeys<
	S extends string,
	C extends DictConfigProps<C>,
	ITEM = DictItemProps<C>[]
> = C['structure'] extends typeof ObjectMapStructure
	? RestStringMapKeys<S, C, ITEM>
	: S extends `${infer Key},${infer Rest}`
	? { [K in Key]: DefaultItemStructure<C> | undefined } & RestStringMapKeys<Rest, C, ITEM>
	: DefaultItemStructure<C> | undefined

type InterStructure<K extends string, C extends DictConfigProps<C>> = C['structure'] extends typeof ObjectStructure
	? ObjectDictProps<K, C>
	: C['structure'] extends typeof ObjectMapStructure
	? ObjectMapDictProps<K, C, StringMapKeys<K, C>>
	: StringMapKeys<K, C>

export type { ObjectStructure, ObjectMapStructure, DictConfigProps, DictItemProps, DictProps, InterStructure }
