import { promptsPart1, type PromptItem } from './prompts-part1'
import { promptsPart2 } from './prompts-part2'

export type { PromptItem }
export const promptsData: PromptItem[] = [...promptsPart1, ...promptsPart2]
