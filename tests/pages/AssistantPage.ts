import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage.ts';

export class AssistantPage extends BasePage {
  readonly questionInput: Locator;
  readonly askButton: Locator;
  readonly conversation: Locator;
  readonly answers: Locator;

  constructor(page: Page) {
    super(page);
    this.questionInput = page.getByLabel('Your question');
    this.askButton = page.getByRole('button', { name: 'Ask', exact: true });
    this.conversation = page.getByRole('log', { name: 'Conversation' });
    this.answers = this.conversation.getByTestId('answer');
  }

  async open(): Promise<void> {
    await this.goTo('/#/assistant');
  }

  async ask(question: string): Promise<void> {
    await this.questionInput.fill(question);
    await this.askButton.click();
  }

  async assertAnswer(text: string): Promise<void> {
    await expect(this.answers).toContainText(text);
  }
}
