import { describe, expect, test, vi, Mock, it, beforeAll, afterEach, afterAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import _ from '@shared/deps/lodash';
import { deepOmitBy, formateObjToParamStr, downloadFileFromUrl, formatNumber, hideNumber } from '../common/index'

describe('deepOmitBy', () => {
    test('输入null时返回null', () => {
        expect(deepOmitBy(null)).toBeNull();
    });

    test('输入undefined时返回undefined', () => {
		expect(deepOmitBy(undefined)).toBeUndefined()
	})

    test('递归清除含有无效值的属性', () => {
        const input = {
            a: undefined,
            b: { c: undefined, d: 2 },
            e: [1, undefined, { f: undefined }]
        };
        const expected = {
            b: { d: 2 },
            e: [1, {}]
        };
        expect(deepOmitBy(input)).toEqual(expected);
    });

    test('递归过滤复杂数组', () => {
        const input = [
            undefined,
            { a: 1, b: undefined },
            [2, undefined, { c: undefined }]
        ];
        const expected = [
            { a: 1 },
            [2, {}]
        ];
        expect(deepOmitBy(input)).toEqual(expected);
    });

    test('过滤用户自定义值(e.g. 过滤null)', () => {
        const input = {
            a: null,
            b: { c: null, d: 'keep' },
            e: [null, 42]
        };
        const predicate = (val: any) => _.isNull(val);
        const expected = {
            b: { d: 'keep' },
            e: [42]
        };
        expect(deepOmitBy(input, predicate)).toEqual(expected);
    });

    test('保留其他类型的值', () => {
        const input = {
            number: 0,
            boolean: false,
            string: '',
            emptyArray: [],
            emptyObject: {},
            date: new Date(),
            func: () => { }
        };
        const result = deepOmitBy(input);
        expect(result).toEqual(input);
    });

    test('处理复杂结构', () => {
        const input = {
            a: [
                undefined,
                {
                    b: {
                        c: [undefined, { d: undefined }],
                        e: null
                    }
                }
            ],
            f: {
                g: undefined,
                h: [{ i: undefined }, 10]
            }
        };
        const expected = {
            a: [
                {
                    b: {
                        c: [{}],
                        e: null
                    }
                }
            ],
            f: {
                h: [{}, 10]
            }
        };
        expect(deepOmitBy(input)).toEqual(expected);
    });
});

describe('formateObjToParamStr', () => {
	it('空对象应返回空字符串', () => {
		expect(formateObjToParamStr({})).toBe('')
	})

	it('普通键值对转换', () => {
		expect(formateObjToParamStr({ a: 'test', b: 123 })).toBe('a=test&b=123')
	})

	it('应正确转义特殊字符', () => {
		const input = { key: '% + /?&=#' }
		const expected = 'key=%25%20%2B%20%2F%3F%26%3D%23'
		expect(formateObjToParamStr(input)).toBe(expected)
	})

	it('多参数处理与连接顺序', () => {
		const result = formateObjToParamStr({ b: 2, a: 1 })
		const parts = result.split('&')
		expect(parts).toContain('a=1')
		expect(parts).toContain('b=2')
		expect(parts.length).toBe(2)
	})

	it('处理不同类型值', () => {
		const input = {
			num: 123,
			bool: true,
			nil: null,
			undef: undefined,
			str: 'hello'
		}

		const result = formateObjToParamStr(input)
		expect(result).toContain('num=123')
		expect(result).toContain('bool=true')
		expect(result).toContain('nil=null')
		expect(result).toContain('undef=undefined')
		expect(result).toContain('str=hello')
	})

	it('键包含特殊字符时不转义', () => {
		expect(formateObjToParamStr({ 'key&': 'value' })).toBe('key&=value')
	})

	it('处理空字符串值', () => {
		expect(formateObjToParamStr({ key: '' })).toBe('key=')
	})

	it('处理多层转义字符', () => {
		expect(formateObjToParamStr({ k: '%25' })).toBe('k=%2525')
	})
})

describe('downloadFileFromUrl', () => {
	const originalCreateElement = document.createElement
	const originalURL = window.URL
	let mockAnchor: HTMLAnchorElement
	let clickHandler: (fn?: Function) => Mock
	let revokeObjectURLHandler: (fn?: Function) => Mock

	beforeAll(() => {
		// 模拟 URL 方法
		window.URL.createObjectURL = vi.fn().mockReturnValue('blob:mock-url')
		window.URL.revokeObjectURL = vi.fn()

		// 模拟 fetch
		global.fetch = vi.fn().mockResolvedValue({
			blob: vi.fn().mockResolvedValue(new Blob(['test']))
		} as unknown as Response)

		// 模拟 anchor 元素
		clickHandler = vi.fn()
		revokeObjectURLHandler = vi.fn()

		mockAnchor = {
			href: '',
			download: '',
			click: clickHandler,
			remove: revokeObjectURLHandler
		} as unknown as HTMLAnchorElement

		document.createElement = vi.fn().mockImplementation(tagName => {
			return tagName === 'a' ? mockAnchor : originalCreateElement(tagName)
		})
	})

	afterEach(() => {
		vi.clearAllMocks()
	})

	afterAll(() => {
		document.createElement = originalCreateElement
		window.URL = originalURL
	})

	describe('有 fileName 的情况', () => {
		it('应正确创建下载链接并触发下载', async () => {
			const testUrl = 'https://example.com/file'
			const testFileName = 'test.txt'

			await downloadFileFromUrl(testUrl, testFileName)

			// 验证 fetch 调用
			expect(fetch).toHaveBeenCalledWith(testUrl)

			// 验证 blob 处理
			expect(window.URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob))

			// 验证 anchor 属性设置
			expect(mockAnchor.href).toMatch(/blob:mock-url/)
			expect(mockAnchor.download).toBe(testFileName)

			// 验证点击和清理
			expect(clickHandler).toHaveBeenCalled()
			expect(revokeObjectURLHandler).toHaveBeenCalled()
		})
	})

	describe('没有 fileName 的情况', () => {
		it('应直接使用原始 URL', async () => {
			const testUrl = 'https://example.com/file'

			await downloadFileFromUrl(testUrl)

			// 验证没有调用 fetch
			expect(fetch).not.toHaveBeenCalled()

			// 验证直接使用原始 URL
			expect(mockAnchor.href).toBe(testUrl)
			expect(mockAnchor.download).toBe('test.txt')

			// 验证点击和清理
			expect(clickHandler).toHaveBeenCalled()
			expect(revokeObjectURLHandler).toHaveBeenCalled()
		})
	})

	describe('异常处理', () => {
		it('应正确处理 fetch 错误', async () => {
			;(fetch as Mock).mockRejectedValueOnce(new Error('Network error'))

			await expect(downloadFileFromUrl('invalid-url', 'test.txt')).rejects.toThrow('Network error')
		})
	})

	describe('浏览器兼容性处理', () => {
		it('应自动添加文件名后缀', async () => {
			const testUrl = 'https://example.com/file'
			const testFileName = 'data'

			await downloadFileFromUrl(testUrl, testFileName)

			// 验证从 Content-Disposition 自动获取文件名（需要扩展实现）
			// 当前实现需要手动传入文件名
		})

		it('应处理不支持 revokeObjectURL 的情况', async () => {
			const originalRevoke = window.URL.revokeObjectURL
			window.URL.revokeObjectURL = null as any

			await expect(downloadFileFromUrl('test', 'file.txt')).resolves.toBe(true)

			window.URL.revokeObjectURL = originalRevoke
		})
	})
})


describe('formatNumber', () => {
    describe('边界条件', () => {
        it('0 值处理', () => {
			expect(formatNumber(0)).toBe('0')
		})
    })
    describe('常规数值处理', () => {
		it('传入1w以上的数字返回万单位加2位小数', () => {
			expect(formatNumber(12340)).toBe('1.23万')
		})
		it('传入1亿以上的数字返回亿单位加2位小数', () => {
			expect(formatNumber(123400000)).toBe('1.23亿')
		})
	})
})

describe('hideNumber', () => {
	describe('常规场景', () => {
		test('默认参数处理手机号', () => {
			expect(hideNumber('13812345678')).toBe('138****5678')
		})

		test('自定义前后保留长度', () => {
			expect(hideNumber('6222021234567890', 4, 3)).toBe('6222*********890')
			expect(hideNumber('123456', 2, 1)).toBe('12***6')
		})
	})

	describe('异常处理', () => {
		test('非数字内容处理', () => {
			expect(hideNumber('abc123def')).toBe('')
		})

		test('特殊值处理', () => {
			expect(hideNumber('')).toBe('')
			expect(hideNumber(null as any)).toBe('')
			expect(hideNumber(undefined as any)).toBe('')
		})

	})

	describe('格式验证', () => {
		test('输出长度一致性', () => {
			const original = '6222021234567890'
			const hidden = hideNumber(original, 4, 4)
			expect(hidden.length).toBe(original.length)
			expect(hidden).toBe('6222********7890')
		})

		test('星号替换正确性', () => {
			expect(hideNumber('123456789', 2, 2)).toBe('12*****89')
			expect(hideNumber('1234', 1, 1)).toBe('1**4')
		})
	})
})