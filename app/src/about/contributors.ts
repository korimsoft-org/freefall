export type Contributor = {
  name: string;
  profileUrl: string;
};

function aContributor(name: string, profileUrl: string): Contributor {
  return {name, profileUrl};
}

export const CONTRIBUTORS: Contributor[] = [
  aContributor('Controller+', 'https://github.com/controller-plus'),
];
