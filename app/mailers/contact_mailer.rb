class ContactMailer < ApplicationMailer

  def send_contact(fields)

    message_body = <<~TEXT
      NEW PORTFOLIO MESSAGE
      ===============================

      Name:
      #{fields[:name]}

      Email:
      #{fields[:email]}

      Reason:
      #{fields[:reason]}

      Subject:
      #{fields[:subject]}

      Message:
      #{fields[:message]}

      ===============================
      Sent through mel-langhoff.com
    TEXT

    mail(
      from: "Mel Langhoff Portfolio <mel@mel-langhoff.com>",
      to: "mel@mel-langhoff.com",
      reply_to: fields[:email],
      subject: "[Portfolio] #{fields[:subject]}",
      body: message_body,
      content_type: "text/plain"
    )

  end

end