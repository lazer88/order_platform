import { Cell, Graph, Shape } from '@antv/x6'

// #region 初始化图形
const ports = {
	groups: {
		top: {
			position: 'top',
			attrs: {
				circle: {
					r: 6,
					magnet: true,
					stroke: '#503fa6',
					strokeWidth: 1,
					fill: '#fff',
					style: {
						visibility: 'hidden'
					}
				}
			}
		},
		right: {
			position: 'right',
			attrs: {
				circle: {
					r: 6,
					magnet: true,
					stroke: '#503fa6',
					strokeWidth: 1,
					fill: '#fff',
					style: {
						visibility: 'hidden'
					}
				}
			}
		},
		bottom: {
			position: 'bottom',
			attrs: {
				circle: {
					r: 6,
					magnet: true,
					stroke: '#503fa6',
					strokeWidth: 1,
					fill: '#fff',
					style: {
						visibility: 'hidden'
					}
				}
			}
		},
		left: {
			position: 'left',
			attrs: {
				circle: {
					r: 6,
					magnet: true,
					stroke: '#503fa6',
					strokeWidth: 1,
					fill: '#fff',
					style: {
						visibility: 'hidden'
					}
				}
			}
		}
	},
	items: [
		{
			group: 'top'
		},
		{
			group: 'right'
		},
		{
			group: 'bottom'
		},
		{
			group: 'left'
		}
	]
}

Graph.registerNode(
	'event',
	{
		inherit: 'circle',
		attrs: {
			body: {
				strokeWidth: 2,
				stroke: '#503fa6',
				fill: '#f7f5fa'
			}
		},
		ports
	},
	true
)

Graph.registerNode(
	'activity',
	{
		inherit: 'rect',
		markup: [
			{
				tagName: 'rect',
				selector: 'body'
			},
			{
				tagName: 'image',
				selector: 'img'
			},
			{
				tagName: 'text',
				selector: 'label'
			}
		],
		attrs: {
			body: {
				rx: 6,
				ry: 6,
				stroke: '#503fa6',
				fill: '#f7f5fa',
				strokeWidth: 1
			},
			img: {
				x: 6,
				y: 6,
				width: 16,
				height: 16,
				xlinkHref:
					'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAABUJJREFUeF7tnVt24yAMQE031nQH+Z12MW0WM53f7KD2xuo5zqMn0zMtAgQS9OY3IEC6SAJjHKbBfvvd75dpDc+RYc3H5fGhxtCt208dU0it4L38/v51FfUxhIfj/GsWlU0oZN1+QldPRQEgVWOR8gCgrNBUcdYGsG4/VV94gFSN4QGUNaYsznoGWrefqk6XHmC/+7NLHchH+XV9E9UN62Ga7tSTwKlR+1oJrBsAhMsnkW1/UKF5CuFQAoMLAPb3r9uszZ/1P8ji/x1qwZLWHABmvgq92Rtb9gAw+1UIOC6PWbbMqqTS44sQcdas2eiIsjLDAACMAgMAjGLJzHEAQKbiRqkGAKNYMnMcAJCpuFGqDQ+AdOu20Vbsl9xoty+Wl3e+oZ9VgJBw8bJSKC/VQWi3ry3v83gAINXCjR8HA8BV4cIZW1thMV6029eWhwdIBCpm8M//axtMW974AJxPBd9/a7iwLsf56SXVuJLyl4dbau0DQOUZKzGqZRkAAICqx9yHWwVYztYabeMB8AB4gBMDwmVgjVloKbMLD3A+xfued6Yv/h7fVf/zFNalvjHu5pJDltr9cw3AsOf5wnqotUxMBcQtAKdZL31QkTpqD+WdQOAXAOlbuB6MmdsHBxC4BGD42X8LjDEEAJA7ezXrGUIAAJqGLJFlBAEAlBhNu64BBACgbcRSeY0hAIBSg9Wo3xCCEQDQfwdfbtS83UmJ/EYQdA9A7kuLEhvEyoheO99OG8u3o/9tsgEEABCz8jf/ywAI5/sCc3c1K0MAAA0A2B7+FG1uVYQAABoBsDXjEQIAaAiARwgAoDEA3iAAAAMAPEEAAEYAeIEAAAwB8AABABgDYA0BADgAwBICAHACgBUEAOAIAAsIAMAZAK0hAACHALSEAACcAtAKAgBwDEALCADAOQClEMQOzABABwCUQAAABQaOVZWeCNJ6GzjnPAEAxKxY8H9rAHI8AQAUGDhWVQTANNU4tSw+jQwAMSsW/C8EoKCF8qoAUK7DLyUAQFy5WbeEpSQ7McLjXcwvAQBx3Y0NwPnW0Oe4GuxKxCYI+wAFtunhDiMAKDCwpKp4BkmEVSgDABWUeivSuxcAgMoA3GzObLmAeH3eoFunJgCglaavr36d2su81FLa1/N19SLYAECq1I7KaS6TxTlM5lW6Qy8DrZgBgBvNx1yclZFqtgsAACC+Rjc2QQgBNadqJdl4ADwAHuDKQMzFVZqEpmLxAHgAPAAeYH2TuKGYhyQJlGjRWRlCACGAEEAIIASInnY5894q3SEEEAIIAYQAQgAhQBBQWAYKlNRbEXIAcgByAHIAcgByAEHsIgcQKKm3IuQA5ADkAOQA5ADkAILYRQ4gUFJvRcgByAHIAcgByAHIAQSxixxAoKTeipADkAOIc4Bp+3bxdz/pFTe8HOrHT6R4ALVeA4CaKosFAQAhQB4CinG7CMADaGmyXA4eAA+AB2AjSLYRVO5vCAFqOtQSZBECYhtKX42NO4K0rH4jpzkAYT0c56eXnKEAQI7WInWaAlBg/G0YAGAPQN4HK8K6bF3PnfnXYQOAMQC5sVur2wCgpcnMHAAAKhjAWmRKDgAA1taq0D4AsBMo3gnEA1SYgdYi8QB4ADzABwMhPFjPyPbtv++kH6saPgS0V35fLQJAX/ZS7y0AqKu0L4EA0Je91HsLAOoq7UsgAPRlL/XedgnApgXxLdbqKhtK4HxcHk2XyVlPA08AdPBhZveoFB7m0BhfNgB4gUL1OzD+NoIiAC4QXD+MIPpSZqHaRqg+T2FdSk/yaCniL3yJX+qeNbXIAAAAAElFTkSuQmCC'
			},
			label: {
				fontSize: 12,
				fill: '#262626'
			}
		},
		ports
	},
	true
)

Graph.registerNode(
	'gateway',
	{
		inherit: 'polygon',
		attrs: {
			body: {
				refPoints: '0,10 10,0 20,10 10,20',
				strokeWidth: 2,
				stroke: '#503fa6',
				fill: '#f7f5fa'
			},
			label: {
				text: '+',
				fontSize: 40,
				fill: '#503fa6'
			}
		},
		ports
	},
	true
)

Graph.registerEdge(
	'bpmn-edge',
	{
		inherit: 'edge',
		router: {
			name: 'manhattan',
			args: {
				startDirections: ['right'],
				endDirections: ['left']
			}
		},
		attrs: {
			line: {
				stroke: '#A2B1C3',
				strokeWidth: 2
			}
		},
		defaultLabel: {
			markup: [
				{
					tagName: 'rect',
					selector: 'body'
				},
				{
					tagName: 'text',
					selector: 'label'
				}
			],
			attrs: {
				label: {
					fill: '#000',
					fontSize: 14,
					textAnchor: 'middle',
					textVerticalAnchor: 'middle',
					pointerEvents: 'none'
				},
				body: {
					ref: 'label',
					// fill: '#ffd591',
					// stroke: '#ffa940',
					stroke: '#cac5e6',
					fill: '#f7f5fa',
					strokeWidth: 2,
					rx: 4,
					ry: 4,
					refWidth: '120%',
					refHeight: '140%',
					refX: '-10%',
					refY: '-20%'
				}
			},
			position: {
				distance: 0.5,
				options: {
					absoluteDistance: true,
					reverseDistance: true
				}
			}
		},
		ports
	},
	true
)

export { Graph }
