import {within} from '@testing-library/dom';
import {ABOUT_LICENSES_EVENT, GameAbout} from './about';
import {ZOOM_SCREEN_MS} from '../zoom-screen/zoom-screen';

type AboutPage = {
  about: GameAbout;
  aboutButton: HTMLButtonElement;
  backButton: () => HTMLElement;
};

function givenAnAbout(): AboutPage {
  document.body.innerHTML = `
        <div id="board">
            <button id="about-button">About</button>
            <game-about id="about" hidden></game-about>
        </div>`;
  const about: GameAbout = document.getElementById('about') as GameAbout;
  return {
    about,
    aboutButton: document.getElementById('about-button') as HTMLButtonElement,
    backButton: () => within(about).getByRole('button', {name: 'Back'}),
  };
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

describe('GameAbout', () => {
  it('is hidden at first', () => {
    const {about} = givenAnAbout();

    expect(about).toBeInstanceOf(GameAbout);
    expect(about.hidden).toBe(true);
  });

  it('shows the logo in its header, the credit line, the copyleft GPL-3.0 line, the build of the test globals, Licenses and Back when opened, focusing Licenses', () => {
    const {about, aboutButton, backButton} = givenAnAbout();

    about.open(aboutButton);

    expect(about.hidden).toBe(false);
    expect(about.classList.contains('zooming-in')).toBe(true);
    expect(
      within(about.querySelector('header') as HTMLElement).queryByRole('img', {
        name: 'Freefall',
      }),
    ).not.toBeNull();
    expect(about.querySelector('.about-credit')?.textContent).toBe(
      'Created by Korimsoft in 2019–2026',
    );
    expect(within(about).queryByRole('img', {name: 'Copyleft'})).not.toBeNull();
    expect(within(about).queryByText('GPL-3.0')).not.toBeNull();
    expect(within(about).queryByText('Build test-branch')).not.toBeNull();
    expect(within(about).queryByText('(based on v1)')).not.toBeNull();
    expect(backButton()).not.toBeNull();
    expect(document.activeElement).toBe(
      within(about).getByRole('button', {name: 'Licenses'}),
    );
  });

  it('links Korimsoft in the credit line to their GitHub profile in a new tab', () => {
    const {about, aboutButton} = givenAnAbout();

    about.open(aboutButton);

    const profileLink: HTMLAnchorElement = within(about).getByRole('link', {
      name: 'Korimsoft',
    });
    expect(profileLink.href).toBe('https://github.com/Korimsoft');
    expect(profileLink.target).toBe('_blank');
  });

  it('lists Controller+ first under Contributors, linked to their GitHub profile in a new tab', () => {
    const {about, aboutButton} = givenAnAbout();

    about.open(aboutButton);

    expect(
      within(about).queryByRole('heading', {name: 'Contributors'}),
    ).not.toBeNull();
    const [firstContributor]: HTMLElement[] =
      within(about).getAllByRole('listitem');
    const profileLink: HTMLAnchorElement = within(firstContributor).getByRole(
      'link',
      {name: 'Controller+'},
    );
    expect(profileLink.href).toBe('https://github.com/controller-plus');
    expect(profileLink.target).toBe('_blank');
  });

  it('zooms back out on Back, giving the focus back to About', () => {
    const {about, aboutButton, backButton} = givenAnAbout();
    about.open(aboutButton);

    backButton().click();
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);

    expect(about.hidden).toBe(true);
    expect(document.activeElement).toBe(aboutButton);
  });

  it('asks for the licenses screen on Licenses, naming the Licenses button as its origin', () => {
    const {about, aboutButton} = givenAnAbout();
    const onLicenses: jest.Mock = jest.fn();
    about.addEventListener(ABOUT_LICENSES_EVENT, onLicenses);
    about.open(aboutButton);
    const licensesButton: HTMLElement = within(about).getByRole('button', {
      name: 'Licenses',
    });

    licensesButton.click();

    expect(onLicenses).toHaveBeenCalledTimes(1);
    expect(
      (onLicenses.mock.calls[0][0] as CustomEvent<HTMLElement>).detail,
    ).toBe(licensesButton);
    expect(about.hidden).toBe(false);
  });

  it('keeps one header and its two buttons when it is moved', () => {
    const {about} = givenAnAbout();

    document.body.append(about);

    expect(about.querySelectorAll('header')).toHaveLength(1);
    expect(within(about).getAllByRole('button', {hidden: true})).toHaveLength(
      2,
    );
  });
});
