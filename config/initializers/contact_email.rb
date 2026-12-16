unless Rails.env.test?

  Rails.application.config.action_mailer.delivery_method = :smtp

  Rails.application.config.action_mailer.perform_deliveries = true

  Rails.application.config.action_mailer.raise_delivery_errors = true

  Rails.application.config.action_mailer.smtp_settings = {

    address: "mail.privateemail.com",

    port: 587,

    domain: "mel-langhoff.com",

    user_name: "mel@mel-langhoff.com",

    password: ENV["CONTACT_EMAIL_PASSWORD"],

    authentication: :plain,

    enable_starttls: true,

    openssl_verify_mode: "peer",

    open_timeout: 5,

    read_timeout: 10

  }

end