export default {
    preset: 'ts-jest',
    testEnvironment: 'node',
    transformIgnorePatterns: ['<rootDir>/node_modules/'],
    transform: {
        '^.+\\.ts?$': [
            'ts-jest',
            {
                useESM: true,
                tsconfig: 'tsconfig.app.json'
            }
        ]
    }
}
