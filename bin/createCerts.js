const { createCA, createCert } = require('mkcert')
const { writeFileSync, existsSync } = require('fs')

const main = async () => {
    const keyExists = existsSync('./certs/key.pem')
    const certExists = existsSync('./certs/cert.pem')

    if (keyExists && certExists) return

    const ca = await createCA({
        organization: 'NICWANDS',
        countryCode: 'US',
        state: 'Nort Carolina',
        locality: 'Asheville',
        validity: 365,
    })

    const { key, cert } = await createCert({
        ca: { key: ca.key, cert: ca.cert },
        domains: ['127.0.0.1', 'localhost'],
        validity: 365,
    })

    writeFileSync('./certs/key.pem', key, 'utf-8')
    writeFileSync('./certs/cert.pem', cert, 'utf-8')
}

main()
